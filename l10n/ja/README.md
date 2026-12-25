<!-- GENERATED FILE, do not edit by hand. Source: dict/ja/, build: npm run dict -->

# ja review sheet

Every string of the ja dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/ja/GLOSSARY.md). A term that is wrong there is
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
- **File**: the dictionary file under `dict/ja/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 5305 |
| kept in English on purpose | 68 |
| same as English | 0 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 858 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| context-dependent translations | 57 |
| sentences translated as one unit | 199 |
| window titles | 45 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Context compaction interrupted |
| [2](strings-02.md) | Context compaction skipped | Give Claude Code its Artifact tools to r… |
| [3](strings-03.md) | Give every thread without a project its… | Only from a thread: a header whose value… |
| [4](strings-04.md) | Only from a thread: propose it for this… | Search scope |
| [5](strings-05.md) | Search settings | unassigned |
| [6](strings-06.md) | Unattributed | ⚡ agent |

## Templates

Labels that bb builds with a number or a name (`dict/ja/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
of the same label. ja has no plural forms: a translation is a single line.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | `{n}`件のプロジェクト |
| `{n}` machine<br>`{n}` machines | `{n}`台のマシン |
| `{n}` thread<br>`{n}` threads | `{n}`件のスレッド |
| On `{name}` | `{name}` 上 |
| Import `{n}` project<br>Import `{n}` projects | `{n}`件のプロジェクトをインポート |
| `{n}` machines need attention | `{n}`台のマシンに対応が必要です |
| `{n}` machines are offline | `{n}`台のマシンがオフラインです |
| Installed on `{n}` machines | `{n}`台のマシンにインストール済み |
| Installed on `{n}` of `{n2}` machines | `{n2}`台中`{n}`台のマシンにインストール済み |
| Update all `{n}` machines now | `{n}`台のマシンをすべて今すぐ更新 |
| Update all `{n}` plugin<br>Update all `{n}` plugins | `{n}`個のプラグインをすべて更新 |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | `{n}`個のプラグインが実行されていません |
| `{n}` thread running<br>`{n}` threads running | `{n}`件のスレッドが実行中 |
| Updates when all threads are idle (`{n}` running) | すべてのスレッドが待機中になったら更新（`{n}`件実行中） |
| Archive `{n}` threads? | `{n}`件のスレッドをアーカイブしますか？ |
| Delete `{n}` threads? | `{n}`件のスレッドを削除しますか？ |
| Delete `{n}` thread<br>Delete `{n}` threads | `{n}`件のスレッドを削除 |
| Archive `{n}` thread<br>Archive `{n}` threads | `{n}`件のスレッドをアーカイブ |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | `{n}`件のスレッドのアーカイブを解除 |
| Mention `{n}` threads | `{n}`件のスレッドをメンション |
| `{n}` threads updated | `{n}`件のスレッドを更新しました |
| Show `{n}` more | さらに`{n}`件を表示 |
| `{n}` more | ほか`{n}`件 |
| Step `{n}` of `{n2}` | ステップ `{n}`/`{n2}` |
| Context window `{n}`% used | コンテキストウィンドウ `{n}`% 使用済み |
| Updated bb to `{name}` | bb を `{name}` に更新しました |
| `{n}` file<br>`{n}` files | `{n}`個のファイル |
| `{n}` tool<br>`{n}` tools | `{n}`個のツール |
| `{n}` command<br>`{n}` commands | `{n}`件のコマンド |
| `{n}` search<br>`{n}` searches | `{n}`回の検索 |
| `{n}` image<br>`{n}` images | `{n}`枚の画像 |
| `{n}` subagent<br>`{n}` subagents | `{n}`件のサブエージェント |
| `{n}` web page<br>`{n}` web pages | `{n}`件の Web ページ |
| `{n}`m ago<br>`{n}` min ago | `{n}`分前 |
| `{n}`h ago | `{n}`時間前 |
| `{n}`d ago | `{n}`日前 |
| `{n}`w ago | `{n}`週間前 |
| `{n}` warm worktree<br>`{n}` warm worktrees | 準備済みワークツリー`{n}`件 |
| Update `{n}` CLIs and plugins | `{n}`件の CLI とプラグインを更新 |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | `{n}`件のエージェント CLI を更新 |
| Update `{n}` plugin<br>Update `{n}` plugins | `{n}`個のプラグインを更新 |
| Restart into bb `{name}` now | 今すぐ再起動して bb `{name}` にする |
| ::`{name}` directives | ::`{name}` ディレクティブ |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | リポジトリのデフォルトブランチを使います。準備済みワークツリーが`{n}`件あるので、スレッドはすぐに開始します。 |
| Open workspace in `{name}` | `{name}` でワークスペースを開く |
| Allow network connection to `{name}`? | `{name}` へのネットワーク接続を許可しますか？ |
| Tool: `{name}` | ツール：`{name}` |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | 権限：`{n}`件のパスの読み取り |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | 権限：`{n}`件のパスへの書き込み |
| Item: `{name}` | 項目：`{name}` |
| Command: `{name}` | コマンド：`{name}` |
| Action: `{name}` | 操作：`{name}` |
| Write root: `{name}` | 書き込みルート：`{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | セッション単位の許可：`{n}`件のパスの読み取り |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | セッション単位の許可：`{n}`件のパスへの書き込み |
| Today, `{n}`:`{n2}` | 今日 `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | 今日 `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | 今日 `{n}`:`{n2}` PM |
| Explored `{n}` file<br>Explored `{n}` files | 探索：`{n}`個のファイル |
| Explored `{n}` search<br>Explored `{n}` searches | 探索：`{n}`回の検索 |
| Explored `{n}` list<br>Explored `{n}` lists | 探索：`{n}`件の一覧 |
| Exploring `{n}` file<br>Exploring `{n}` files | 探索中：`{n}`個のファイル |
| Exploring `{n}` search<br>Exploring `{n}` searches | 探索中：`{n}`回の検索 |
| Exploring `{n}` list<br>Exploring `{n}` lists | 探索中：`{n}`件の一覧 |
| Reply to `{n}` thread<br>Reply to `{n}` threads | `{n}`件のスレッドに返信 |
| Sent to `{n}` thread<br>Sent to `{n}` threads | `{n}`件のスレッドに送信しました |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | `{n}`件のスレッドに送信できませんでした |
| Write a follow-up for all `{n}` threads | `{n}`件のスレッドすべてへのフォローアップを入力 |
| Running `{n}` background script<br>Running `{n}` background scripts | `{n}`個のバックグラウンドスクリプトを実行中 |
| Running `{n}` background agent<br>Running `{n}` background agents | `{n}`個のバックグラウンドエージェントを実行中 |
| Running `{n}` background command<br>Running `{n}` background commands | `{n}`件のバックグラウンドコマンドを実行中 |
| Running `{n}` background activities | `{n}`件のバックグラウンド処理を実行中 |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | `{n}`個のバックグラウンドスクリプトを実行中：`{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | `{n}`個のバックグラウンドエージェントを実行中：`{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | `{n}`件のバックグラウンドコマンドを実行中：`{name}` |
| Running `{n}` background activities: `{name}` | `{n}`件のバックグラウンド処理を実行中：`{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | `{n}`件のスレッドに送信（Enter） |
| Sign in to `{name}` | `{name}` にサインイン |
| Sign in as `{name}`. | `{name}` としてサインインしてください。 |
| Connections in `{name}` | `{name}` の接続 |
| Who can use `{name}` | `{name}` の利用範囲 |
| Signed in · until `{name}` | サインイン済み · `{name}` まで |
| Collapse `{name}` section | 「`{name}`」セクションを折りたたむ |
| Expand `{name}` section | 「`{name}`」セクションを展開 |
| New thread in `{name}` section | 「`{name}`」セクションに新しいスレッド |
| `{name}` section actions | 「`{name}`」セクションの操作 |
| Collapse `{name}` threads | 「`{name}`」のスレッドを折りたたむ |
| Expand `{name}` threads | 「`{name}`」のスレッドを展開 |
| Project: `{name}` | プロジェクト：`{name}` |
| Section: `{name}` | セクション：`{name}` |
| Attachment: `{name}` | 添付ファイル：`{name}` |
| Folder: `{name}` | フォルダー：`{name}` |
| Thread storage: `{name}` | スレッドのストレージ：`{name}` |
| Tasks: `{name}` | タスク：`{name}` |
| Docs: `{name}` | ドキュメント：`{name}` |
| GitHub issues: `{name}` | GitHub の Issue：`{name}` |
| GitHub pull requests: `{name}` | GitHub のプルリクエスト：`{name}` |
| Environment: `{name}` | 環境：`{name}` |
| Nothing to update on `{name}`. | `{name}` には更新がありません。 |
| Copy branch name: `{name}` | ブランチ名をコピー：`{name}` |
| Detached HEAD: `{name}` | 切り離された HEAD：`{name}` |
| Empty branch: `{name}` | 空のブランチ：`{name}` |
| Current: `{name}` | 現在：`{name}` |
| Checkout branch: `{name}` | ブランチをチェックアウト：`{name}` |
| Create a new branch from `{name}` | `{name}` から新しいブランチを作成 |
| Even with `{name}` | `{name}` と同期済み |
| `{n}` ahead of `{name}` | `{name}` より `{n}`件先行 |
| `{n}` behind `{name}` | `{name}` より `{n}`件遅れ |
| `{n}` ahead, `{n2}` behind `{name}` | `{name}` より `{n}`件先行、`{n2}`件遅れ |
| `{n}` ahead, `{n2}` behind relative to `{name}` | `{name}` より `{n}`件先行、`{n2}`件遅れ |
| `{n}` ahead | `{n}`件先行 |
| `{n}` behind | `{n}`件遅れ |
| `{n}` ahead, `{n2}` behind | `{n}`件先行、`{n2}`件遅れ |
| `{name}` is offline | マシン「`{name}`」はオフラインです |
| `{name}` cleanup failed | マシン「`{name}`」のクリーンアップに失敗しました |
| `{name}` is offline. | `{name}` はオフラインです。 |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | スキルは `{name}` の \~/.agents/skills と \~/.claude/skills に配置され、既存のコピーは置き換えられます。 |
| Nothing to update on all `{n}` machines. | `{n}` 台すべてのマシンに更新がありません。 |
| `{name}` thread limit | `{name}` のスレッド上限 |
| Create a worktree from `{name}` | `{name}` からワークツリーを作成 |
| Ran `{name}` | `{name}` を実行しました |
| Ran `{n}` command<br>Ran `{n}` commands | 実行：`{n}`件のコマンド |
| Ran `{n}` tool<br>Ran `{n}` tools | 実行：`{n}`個のツール |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | `{n}`件の子スレッドを折りたたむ |
| `{n}` active child thread<br>`{n}` active child threads | `{n}`件のアクティブな子スレッド |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | `{n}`件のアクティブな子スレッド、入力が必要：`{name}` |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | 実行：`{n}`件のプラグインステップ |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | オンラインのマシン（`{n}`）に更新はありません。オフライン：`{n2}`。 |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | `{name}` からワークツリーを作成し、`{name2}` はそれぞれのデフォルトブランチからワークツリーを作成 |
| Steer current run (Enter), `{name}` to queue | 実行中のターンに割り込み（Enter）、`{name}` でキューに追加 |
| Steer when ready (Enter), `{name}` to queue | 準備ができたら割り込み（Enter）、`{name}` でキューに追加 |
| Queue follow-up (Enter), `{name}` to steer | フォローアップをキューに追加（Enter）、`{name}` で割り込み |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | 有効にすると、localhost の URL が、BB を開くときに使っているホストまたは IP アドレスに書き換えられます。例：`{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | `{n}`件のスレッドをアーカイブしました |
| Plugin: `{name}` | プラグイン：`{name}` |
| Uploading `{name}` | `{name}` をアップロードしています |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | bb がワークツリー用に作成するすべてのブランチ名の先頭に付けます（例：`{name}`）。空欄にするとプレフィックスなしになります。 |
| {label} (skipped) | {label}（スキップ済み） |
| {label} · paired {label2} | {label} · ペアリング：{label2} |
| last seen {label} | 最終オンライン：{label} |
| `{n}` question<br>`{n}` questions | `{n}`件の質問 |
| Question `{n}` | 質問 `{n}` |
| Question `{n}` of `{n2}` | 質問 `{n}` / `{n2}` |
| `{n}` of `{n2}` | `{n}` / `{n2}` |
| `{n}`% used | `{n}`%使用済み |
| Resets in `{n}` min | `{n}`分後にリセット |
| Resets in `{n}` hr | `{n}`時間後にリセット |
| Resets in `{n}` hr `{n2}` min | `{n}`時間`{n2}`分後にリセット |
| Resets `{name}` | リセット：`{name}` |
| Weekly · `{name}` | 週間 · `{name}` |
| Five-hour limit · `{name}` | 5時間上限 · `{name}` |
| Daily limit · `{name}` | 1日上限 · `{name}` |
| `{n}` day limit | `{n}`日上限 |
| `{n}` hour limit | `{n}`時間上限 |
| Exhausted · resets in `{n}`h `{n2}`m | 上限に到達 · `{n}`時間`{n2}`分後にリセット |
| Exhausted · resets in `{n}`m | 上限に到達 · `{n}`分後にリセット |
| Exhausted · resets `{name}` | 上限に到達 · リセット：`{name}` |
| Held · retry at `{name}` | 保留中 · `{name}`に再試行 |
| `{n}` hour | `{n}`時間 |
| `{n}` minute | `{n}`分 |
| `{n}` day | `{n}`日間 |
| issued `{n}` min ago | `{n}`分前に発行 |
| issued `{n}`h ago | `{n}`時間前に発行 |
| issued `{n}`d ago | `{n}`日前に発行 |
| used `{n}` min ago | 最終使用 `{n}`分前 |
| used `{n}`h ago | 最終使用 `{n}`時間前 |
| used `{n}`d ago | 最終使用 `{n}`日前 |
| Column `{n}` | 列`{n}` |
| Showing the first `{n}` rows. | 最初の`{n}`行を表示しています。 |
| Showing the first `{n}` columns. | 最初の`{n}`列を表示しています。 |
| Showing the first `{n}` rows and `{n2}` columns. | 最初の`{n}`行と`{n2}`列を表示しています。 |
| Mentions with `{name}` | `{name}` でメンション |
| Show `{name}` panel | 「`{name}`」パネルを表示 |
| `{n}` processor<br>`{n}` processors | プロセッサー`{n}`個 |
| Auto (`{n}`) | 自動（`{n}`） |
| `{n}` ready | `{n}`件準備完了 |
| `{n}` setting up | `{n}`件セットアップ中 |
| Project (`{n}`) | プロジェクト（`{n}`） |
| Not found on `{name}`. Pick another machine above. | マシン「`{name}`」には見つかりません。上で別のマシンを選んでください。 |
| `{n}` changed lines. | `{n}` 行の変更があります。 |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | 最初の `{n}` 件の変更されたファイルを表示しています。表示部分: `{n2}` 行追加、`{n3}` 行削除 |
| Fork `{name}` into a new bb skill | 「`{name}`」を新しい bb スキルとしてフォーク |
| `{n}` install<br>`{n}` installs | `{n}`件のインストール |
| Record shortcut for {label}, current shortcut `{name}` | 「{label}」のショートカットを記録、現在のショートカットは `{name}` |
| Record shortcut for {label}, current shortcut unassigned | 「{label}」のショートカットを記録、現在は未割り当て |
| Recording shortcut for {label}. Press keys or Escape to cancel. | 「{label}」のショートカットを記録しています。キーを押すか、Escape でキャンセルします。 |
| Clear shortcut for {label} | 「{label}」のショートカットをクリア |
| Reset shortcut for {label} | 「{label}」のショートカットをリセット |
| Sort: {label} | 並べ替え：{label} |
| Sort: {label}, ascending | 並べ替え：{label}、昇順 |
| Sort: {label}, descending | 並べ替え：{label}、降順 |
| `{name}` update available | `{name}` のアップデートがあります |
| `{name}` CLI not installed | `{name}` CLI がインストールされていません |
| `{name}` update needed | `{name}` のアップデートが必要です |
| Install `{name}` so bb can start `{name}` sessions. | bb で `{name}` のセッションを開始するには `{name}` をインストールしてください。 |
| `{name}`; required `{name2}`+ | `{name}`（`{name2}` 以上が必要です） |
| Installed version unknown; required `{name}`+ | インストール済みのバージョンは不明です（`{name}` 以上が必要です） |
| `{name}`; requires a newer version | `{name}`（より新しいバージョンが必要です） |
| `{name}`; newer release available | `{name}`（新しいリリースがあります） |
| Installed version unknown -\> `{name}` | インストール済みのバージョンは不明 -\> `{name}` |
| Install `{name}` before starting a thread. | スレッドを開始する前に `{name}` をインストールしてください。 |
| Update `{name}` before starting a thread. | スレッドを開始する前に `{name}` を更新してください。 |
| Installed `{name}`; version `{name2}` or newer is required. | インストール済みのバージョンは `{name}` です。`{name2}` 以上が必要です。 |
| Installed `{name}`; a newer version is required. | インストール済みのバージョンは `{name}` です。より新しいバージョンが必要です。 |
| Version `{name}` or newer is required. | バージョン `{name}` 以上が必要です。 |
| Change issue #`{n}` state, currently open | Issue #`{n}` のステータスを変更、現在はオープン |
| Change issue #`{n}` state, currently closed | Issue #`{n}` のステータスを変更、現在はクローズ |
| #`{n}` closed | Issue #`{n}` をクローズしました |
| #`{n}` reopened | Issue #`{n}` を再オープンしました |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | リポジトリ `{n}`件 · {label}に同期 |
| `{n}` repo · synced never<br>`{n}` repos · synced never | リポジトリ `{n}`件 · 未同期 |
| Assigned to #`{n}` | Issue #`{n}` を自分に割り当てました |
| Unassigned from #`{n}` | Issue #`{n}` の自分の割り当てを解除しました |
| `{n}` list<br>`{n}` lists | `{n}`件の一覧 |
| Explored {list} | 探索：{list} |
| Exploring {list} | 探索中：{list} |
| Created `{n}` file<br>Created `{n}` files | 作成：`{n}`個のファイル |
| Deleted `{n}` file<br>Deleted `{n}` files | 削除：`{n}`個のファイル |
| Edited `{n}` file<br>Edited `{n}` files | 編集：`{n}`個のファイル |
| Renamed `{n}` file<br>Renamed `{n}` files | 名前変更：`{n}`個のファイル |
| Creating `{n}` file<br>Creating `{n}` files | 作成中：`{n}`個のファイル |
| Deleting `{n}` file<br>Deleting `{n}` files | 削除中：`{n}`個のファイル |
| Editing `{n}` file<br>Editing `{n}` files | 編集中：`{n}`個のファイル |
| Renaming `{n}` file<br>Renaming `{n}` files | 名前を変更中：`{n}`個のファイル |
| Running `{n}` command<br>Running `{n}` commands | 実行中：`{n}`件のコマンド |
| Ran `{n}` subagent<br>Ran `{n}` subagents | 実行：`{n}`件のサブエージェント |
| Running `{n}` subagent<br>Running `{n}` subagents | 実行中：`{n}`件のサブエージェント |
| Running `{n}` tool<br>Running `{n}` tools | 実行中：`{n}`個のツール |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | 実行中：`{n}`件のプラグインステップ |
| Viewed `{n}` image<br>Viewed `{n}` images | 表示：`{n}`枚の画像 |
| Viewing `{n}` image<br>Viewing `{n}` images | 表示中：`{n}`枚の画像 |
| Generated `{n}` image<br>Generated `{n}` images | 生成：`{n}`枚の画像 |
| Generating `{n}` image<br>Generating `{n}` images | 生成中：`{n}`枚の画像 |
| Updated plan `{n}` time<br>Updated plan `{n}` times | プラン更新：`{n}`回 |
| `{n}` search query<br>`{n}` search queries | `{n}`件の検索クエリ |
| `{n}` plugin step<br>`{n}` plugin steps | `{n}`件のプラグインステップ |
| Researched {list} | 調査：{list} |
| Researching {list} | 調査中：{list} |
| `{n}` file change<br>`{n}` file changes | `{n}`件のファイル変更 |
| Waiting for approval on {list} | 承認を待っています：{list} |
| Denied {list} | 拒否しました：{list} |
| `{n}` error<br>`{n}` errors | `{n}`件のエラー |
| `{n}` interrupted | `{n}`件の中断 |
| {list} | {list} |
| Open folder in `{name}` | `{name}` でフォルダーを開く |
| Open folder in `{name}` (`{name2}`) | `{name}` でフォルダーを開く（`{name2}`） |
| Cleanup failed: {message} | クリーンアップに失敗しました：{message} |
| Machine resume failed: {message} | マシンを再開できませんでした：{message} |
| Machine suspension failed: {message} | マシンを一時停止できませんでした：{message} |
| Needs recovery: {message} | 復旧が必要です：{message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | 復旧が必要です：{message} 環境のフォルダーを確認してから、bb environment cleanup `{name}` --recover を実行してください。 |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | マシンプロバイダー「`{name}`」（プラグイン「`{name2}`」）が失敗しました：{message} |
| Creating `{name}`… | `{name}` を作成しています… |
| `{n}`+ file<br>`{n}`+ files | `{n}`+個のファイル |
| `{n}` of `{n2}` files | `{n2}`個中`{n}`個のファイル |
| `{n}` of `{n2}`+ files | `{n2}`+個中`{n}`個のファイル |
| `{n}` of `{n2}` changed files match the filter | 変更されたファイル `{n2}` 件中 `{n}` 件がフィルターに一致しています |
| `{n}` of `{n2}`+ changed files match the filter | 変更されたファイル `{n2}`+ 件中 `{n}` 件がフィルターに一致しています |
| No files match “`{name}`” | 「`{name}`」に一致するファイルはありません |
| `{n}` star<br>`{n}` stars | `{n}`件のスター |
| `{n}`K stars | `{n}`K件のスター |
| `{n}`M stars | `{n}`M件のスター |
| `{n}`K installs | `{n}`K件のインストール |
| `{n}`M installs | `{n}`M件のインストール |
| No skills match "`{name}`" | 「`{name}`」に一致するスキルはありません |
| No skills match "`{name}`" with these filters. | これらのフィルターで「`{name}`」に一致するスキルはありません。 |
| No skills.sh resources match "`{name}`" | 「`{name}`」に一致する skills.sh のリソースはありません |
| No plugins match "`{name}`" | 「`{name}`」に一致するプラグインはありません |
| No plugins match "`{name}`" with these filters. | これらのフィルターで「`{name}`」に一致するプラグインはありません。 |
| Delete "`{name}`" from its current location? This cannot be undone. | 「`{name}`」を現在の場所から削除しますか？この操作は取り消せません。 |
| `{n}` plugins listed. Adding a marketplace installs nothing. | `{n}`件のプラグインが掲載されています。マーケットプレイスを追加しても何もインストールされません。 |
| Change when queued message `{n}` sends | キュー内のメッセージ`{n}`の送信時刻を変更 |
| Delete queued message `{n}` | キュー内のメッセージ`{n}`を削除 |
| Edit queued message `{n}` | キュー内のメッセージ`{n}`を編集 |
| Editing queued message `{n}` | キュー内のメッセージ`{n}`を編集中 |
| Reorder queued message `{n}` | キュー内のメッセージ`{n}`を並べ替え |
| Send queued message `{n}` now | キュー内のメッセージ`{n}`を今すぐ送信 |
| Steer queued message `{n}` when ready | 準備ができたらキュー内のメッセージ`{n}`で割り込み |
| Queued message `{n}` actions | キュー内のメッセージ`{n}`の操作 |
| `{n}` attachment<br>`{n}` attachments | `{n}`件の添付ファイル |
| Sending today at `{name}` | 今日 `{name}` に送信します |
| Sending tomorrow at `{name}` | 明日 `{name}` に送信します |
| Sending `{name}` at `{name2}` | `{name}` `{name2}` に送信します |
| Local time · `{name}` | ローカル時間 · `{name}` |
| Local time · `{name}` (`{name2}`) | ローカル時間 · `{name}`（`{name2}`） |
| Compact `{n}` tokens before sending | 送信前に`{n}`トークンを圧縮 |
| Compact `{n}`k tokens before sending | 送信前に`{n}`kトークンを圧縮 |
| Compact `{n}`m tokens before sending | 送信前に`{n}`mトークンを圧縮 |
| Keep all `{n}` tokens of history | 履歴をすべて保持（`{n}`トークン） |
| Keep all `{n}`k tokens of history | 履歴をすべて保持（`{n}`kトークン） |
| Keep all `{n}`m tokens of history | 履歴をすべて保持（`{n}`mトークン） |
| Compact `{n}` | `{n}`を圧縮 |
| Compact `{n}`k | `{n}`kを圧縮 |
| Compact `{n}`m | `{n}`mを圧縮 |
| Compact `{n}` tokens, then send (Enter) | `{n}`トークンを圧縮してから送信（Enter） |
| Compact `{n}`k tokens, then send (Enter) | `{n}`kトークンを圧縮してから送信（Enter） |
| Compact `{n}`m tokens, then send (Enter) | `{n}`mトークンを圧縮してから送信（Enter） |
| Send with all `{n}` tokens. | `{n}`トークンをすべて保持したまま送信します。 |
| Send with all `{n}`k tokens. | `{n}`kトークンをすべて保持したまま送信します。 |
| Send with all `{n}`m tokens. | `{n}`mトークンをすべて保持したまま送信します。 |
| Prompt cache expired: compacting `{n}` tokens before sending | プロンプトキャッシュの期限切れ：送信前に`{n}`トークンを圧縮 |
| Prompt cache expired: compacting `{n}`k tokens before sending | プロンプトキャッシュの期限切れ：送信前に`{n}`kトークンを圧縮 |
| Prompt cache expired: compacting `{n}`m tokens before sending | プロンプトキャッシュの期限切れ：送信前に`{n}`mトークンを圧縮 |
| Prompt cache expired: keeping all `{n}` tokens | プロンプトキャッシュの期限切れ：`{n}`トークンをすべて保持 |
| Prompt cache expired: keeping all `{n}`k tokens | プロンプトキャッシュの期限切れ：`{n}`kトークンをすべて保持 |
| Prompt cache expired: keeping all `{n}`m tokens | プロンプトキャッシュの期限切れ：`{n}`mトークンをすべて保持 |
| The next send keeps all `{n}` tokens. Click to compact first | 次回の送信では`{n}`トークンをすべて保持します。クリックすると先に圧縮します |
| The next send keeps all `{n}`k tokens. Click to compact first | 次回の送信では`{n}`kトークンをすべて保持します。クリックすると先に圧縮します |
| The next send keeps all `{n}`m tokens. Click to compact first | 次回の送信では`{n}`mトークンをすべて保持します。クリックすると先に圧縮します |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | プロンプトキャッシュの期限が切れました。次回の送信では先に`{n}`トークンを圧縮します。クリックすると履歴をすべて保持します |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | プロンプトキャッシュの期限が切れました。次回の送信では先に`{n}`kトークンを圧縮します。クリックすると履歴をすべて保持します |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | プロンプトキャッシュの期限が切れました。次回の送信では先に`{n}`mトークンを圧縮します。クリックすると履歴をすべて保持します |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | このスレッドはプロンプトキャッシュの有効期間を過ぎて待機していたため、次のメッセージでは`{n}`トークンすべてを再処理します。処理が遅くなり、コストも増えます。 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | このスレッドはプロンプトキャッシュの有効期間を過ぎて待機していたため、次のメッセージでは`{n}`kトークンすべてを再処理します。処理が遅くなり、コストも増えます。 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | このスレッドはプロンプトキャッシュの有効期間を過ぎて待機していたため、次のメッセージでは`{n}`mトークンすべてを再処理します。処理が遅くなり、コストも増えます。 |
| Asked by the agent through `{name}` | エージェントが `{name}` を通じて質問しています |
| Requested by `{name}` | `{name}` からのリクエスト |
| Loading the `{name}` form | `{name}` のフォームを読み込み中 |
| Waiting for `{name}` to load. | `{name}` の読み込みを待っています。 |
| `{name}` didn't load. | `{name}` を読み込めませんでした。 |
| Show `{name}` with | `{name}` の表示に使う |
| Collapse workflow `{name}` | ワークフロー「`{name}`」を折りたたむ |
| Workflow: `{name}` | ワークフロー：`{name}` |
| Workflow controls: `{name}` | ワークフロー「`{name}`」のコントロール |
| Open workflow `{name}` in side panel | ワークフロー「`{name}`」をサイドパネルで開く |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | `{n}`件のワークフローを折りたたむ |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | `{n}`件のワークフローを実行中。すべて表示 |
| `{n}`/`{n2}` agents | エージェント `{n}`/`{n2}` |
| Background agent: `{name}` | バックグラウンドエージェント：`{name}` |
| Background agent: `{name}` · Model `{name2}` | バックグラウンドエージェント：`{name}` · モデル `{name2}` |
| Background command: `{name}` | バックグラウンドコマンド：`{name}` |
| Background script: `{name}` | バックグラウンドスクリプト：`{name}` |
| Stop background agent: `{name}` | バックグラウンドエージェントを停止：`{name}` |
| Stop background command: `{name}` | バックグラウンドコマンドを停止：`{name}` |
| Stop background script: `{name}` | バックグラウンドスクリプトを停止：`{name}` |
| What `{name}` is doing | `{name}` の実行内容 |
| Model: `{name}` | モデル：`{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | ToDo リスト：`{n2}`件中`{n}`件完了 |
| `{n}`/`{n2}` complete | `{n}`/`{n2}` 完了 |
| `{n}`/`{n2}` steps done | `{n}`/`{n2}` ステップ完了 |
| Retry failed turn from {label} | {label} に失敗したターンを再試行 |
| Scheduled for {label} | {label} に予定 |
| Scheduled for Tomorrow `{name}` | 明日 `{name}` に予定 |
| Held by `{name}` · {message} | `{name}` が保留中 · {message} |
| Waiting for `{name}` to be ready | `{name}` の準備完了を待機中 |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | `{n}`件のスレッドの担当者が変わりました |
| Show `{n}` more line<br>Show `{n}` more lines | あと`{n}`行を表示 |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | `{n}`文字のプレビューです。完了すると出力全体を読み込みます。 |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | `{n}`文字のプレビューです。出力全体が詳細レスポンスの上限を超えています。 |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | `{n}`文字のプレビューです。保存期間が終了したため、出力全体はもう利用できません。 |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | 出力全体を読み込み中（`{n}`文字）… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | 出力全体を読み込めませんでした（`{n}`文字）。 |
| `{n}` character<br>`{n}` characters | `{n}`文字 |
| Generated image: `{name}` | 生成された画像：`{name}` |
| Viewed image: `{name}` | 表示した画像：`{name}` |
| Open image preview: `{name}` | 画像プレビューを開く：`{name}` |
| Open `{name}` in full screen preview | `{name}` を全画面プレビューで開く |
| Copy path for `{name}` | `{name}` のパスをコピー |
| Open `{name}` in editor | `{name}` をエディターで開く |
| `{name}` has no changes to expand | `{name}` に展開できる変更はありません |
| `{name}` image preview | `{name}` の画像プレビュー |
| Open in editor (`{name}`) | エディターで開く（`{name}`） |
| detached `{name}` | 切り離された `{name}` |
| `{name}` (empty) | `{name}`（空） |
| Unknown checkout: {message} | 不明な作業コピー：{message} |
| Could not load models for `{name}`. | `{name}` のモデルを読み込めませんでした。 |
| `{name}` (current thread) | `{name}`（現在のスレッド） |
| Provider, model and reasoning (`{name}`) | プロバイダー、モデル、推論（`{name}`） |
| Turn on {label} to use this model | このモデルを使うには「{label}」をオンにしてください |
| Turn off {label} to use this model | このモデルを使うには「{label}」をオフにしてください |
| Not available with {label} set to {label2} | 「{label}」が「{label2}」のときは使用できません |
| Microphone `{n}` | マイク `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | 添付ファイルのみ（`{n}`ファイル） |
| Attachment only (`{name}`) | 添付ファイルのみ（`{name}`） |
| Failed to attach: `{name}` | 添付できませんでした：`{name}` |
| Failed to attach `{name}`: {message} | `{name}` を添付できませんでした：{message} |
| Question `{n}` answer | 質問 `{n}` への回答 |
| Filter and sort: {label}, {label2} | 絞り込みと並べ替え：{label}、{label2} |
| Filter and sort: {label}, {label2}, ascending | 絞り込みと並べ替え：{label}、{label2}、昇順 |
| Filter and sort: {label}, {label2}, descending | 絞り込みと並べ替え：{label}、{label2}、降順 |
| {label}, ascending. Sort descending | {label}、昇順。降順に並べ替え |
| {label}, descending. Sort ascending | {label}、降順。昇順に並べ替え |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | `{name}`+Enter で分割して開きます。Escape でコマンドに戻ります。 |
| {label} (Esc) | {label}（Esc） |
| Thread details: `{name}` | スレッドの詳細：`{name}` |
| Thread: `{name}` | スレッド：`{name}` |
| `{n}`+ results | `{n}`件以上の結果 |
| A compatible update to `{name}` is still available. Retry when you’re ready. | `{name}` への互換性のあるアップデートは引き続き利用できます。準備ができたら再試行してください。 |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | `{name}` でサーバーが実行されていない場合にのみ移行を中止してください。すでに引き継がれている場合、2 つのサーバーが同じデータで実行されます。 |
| Actions for `{n}` threads | `{n}`件のスレッドの操作 |
| All `{n}` machines are offline. | `{n}`台のマシンがすべてオフラインです。 |
| Allow Full Disk Access for `{name}` | `{name}` にフルディスクアクセスを許可 |
| Already installed for use outside bb at `{name}`, by npm. | bb の外で使うために npm で `{name}` にインストール済みです。 |
| Also listed in `{name}` | `{name}` にも掲載 |
| Also published in `{name}` | `{name}` でも公開 |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | `{name}` にある別の bb が PATH で先に見つかります。この bb をインストールするには、それを削除してください。 |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | ID「`{name}`」の別のプラグインが `{name2}` からインストールされています。このプラグインをインストールするには、それを削除してください。 |
| Browse {label} plugins | 「{label}」カテゴリのプラグインを見る |
| Browse to the project folder on `{name}`, or edit the path directly. | `{name}` 上のプロジェクトフォルダーを参照するか、パスを直接編集してください。 |
| Can't import from `{name}` | `{name}` からインポートできません |
| Can't reach `{name}`. Make sure bb is running there, then retry. | `{name}` に接続できません。そこで bb が実行されていることを確認してから再試行してください。 |
| Cancel signing in to `{name}` | `{name}` へのサインインをキャンセル |
| Category: {label} | カテゴリ：{label} |
| Changelog for bb `{name}` | bb `{name}` の変更履歴 |
| Check `{name}`'s CLIs again | `{name}` の CLI を再確認 |
| Chooses `{name}` (from bb). | `{name}` を選択します（bb から）。 |
| Chooses `{name}` (`{name2}`). | `{name}` を選択します（`{name2}`）。 |
| Chooses `{name}`. | `{name}` を選択します。 |
| Cleanup retried for `{name}` | `{name}` のクリーンアップを再試行しました |
| Collapse finished `{name}` turns | 完了した `{name}` のターンを折りたたむ |
| Copy plugin path: `{name}` | プラグインのパスをコピー：`{name}` |
| Could not read `{name}`'s cookies. | `{name}` の Cookie を読み取れませんでした。 |
| Couldn't change the permission limit for `{name}`. | `{name}` の権限の上限を変更できませんでした。 |
| Couldn't change the settings for `{name}`. | `{name}` の設定を変更できませんでした。 |
| Couldn't check `{name}`. | `{name}` を確認できませんでした。 |
| Couldn't confirm the switch to `{name}` | `{name}` への切り替えを確認できませんでした |
| Couldn't delete the old server copy on `{name}`. | `{name}` 上の古いサーバーのコピーを削除できませんでした。 |
| Couldn't move the server to `{name}` | サーバーを `{name}` に移動できませんでした |
| Couldn't remove `{name}`. | `{name}` を削除できませんでした。 |
| Default shortcut for {label} | 「{label}」のデフォルトのショートカット |
| Default shortcuts for {label} | 「{label}」のデフォルトのショートカット |
| Deleted the old server copy on `{name}` | `{name}` 上の古いサーバーのコピーを削除しました |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | 「`{name}`」を削除すると、プロジェクトとそのすべてのスレッド（アーカイブ済みを含む）が削除されます。作業コピーはディスクに残ります。 |
| Disabling `{name}` failed | `{name}` を無効にできませんでした |
| Enabling `{name}` failed | `{name}` を有効にできませんでした |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | `{name}` 上のプロジェクトフォルダーへの WSL の絶対パスを入力してください（例：/home/me/repo、/mnt/c/...） |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | `{name}` 上のプロジェクトフォルダーへの Windows の絶対パスを入力してください（例：C:\\Users\\me\\repo）。 |
| Enter an absolute path on `{name}` to the project folder. | `{name}` 上のプロジェクトフォルダーへの絶対パスを入力してください。 |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | すべてのマシンとアプリが `{name}` に切り替わっています。移行はもうキャンセルできません。 |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | `{name2}` 上の「`{name}`」のすべてのスレッドがこのフォルダーを読み書きできます。プロジェクトの作業コピーの外にあるフォルダーを選んでください。 |
| Failed to update `{name}`. | `{name}` を更新できませんでした。 |
| Files named `{name}` | ファイル名 `{name}` |
| Filter plugins by category: {label} | カテゴリでプラグインを絞り込む：{label} |
| From the `{name}` plugin. | `{name}` プラグインから。 |
| Global value for `{name}` | `{name}` のグローバル値 |
| Global variable `{name}` | グローバル変数 `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | `{name}` でサーバーが実行されていない場合は、移行を中止してサーバーをここに残してください。このサーバーが停止した場合は、このコンピューターで bb server unlock を実行してください。 |
| Import `{n}` cookie<br>Import `{n}` cookies | `{n}`個の Cookie をインポート |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | `{name}` から `{n}`個の Cookie をインポートしました |
| Install this `{name}` plugin from its listed npm package. | このプラグインを `{name}` が掲載している npm パッケージからインストールします。 |
| Install this `{name}` plugin from its listed source repository. | このプラグインを `{name}` が掲載しているソースリポジトリからインストールします。 |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | `{name}` にインストール済みですが、そのフォルダーが PATH にありません。bb の外で bb を使うには、そのフォルダーを PATH に追加してください。 |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | `{name}` にインストール済みです。どのターミナルからでも bb を操作でき、Claude Code や Codex など bb 外のエージェントも同様です。 |
| Installed the bb CLI skills on `{name}` | `{name}` に bb CLI のスキルをインストールしました |
| It isn’t compatible with this bb. `{name}` remains installed. | この bb と互換性がありません。`{name}` がインストールされたままです。 |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | bb `{name}` が必要です。実行中の bb は `{name2}` です。`{name3}` がインストールされたままです。 |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | bb プラグイン SDK `{name}` が必要です。実行中の SDK は `{name2}` です。`{name3}` がインストールされたままです。 |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | 無効な engines.bb の範囲 "`{name}`" が宣言されています。`{name2}` がインストールされたままです。 |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | 無効な engines.bbPluginSdk の範囲 "`{name}`" が宣言されています。`{name2}` がインストールされたままです。 |
| Kept as direct installs: `{name}` | 直接インストールとして保持：`{name}` |
| Last refresh failed: {message} | 最後の更新に失敗しました：{message} |
| Line `{n}`: expected NAME=value. | `{n}`行目：NAME=value の形式が必要です。 |
| Line `{n}`: unexpected text after closing quote. | `{n}`行目：閉じ引用符の後に余分なテキストがあります。 |
| Line `{n}`: unterminated " quote. | `{n}`行目：" の引用符が閉じられていません。 |
| Line `{n}`: unterminated ' quote. | `{n}`行目：' の引用符が閉じられていません。 |
| Marketplace to install `{name}` from | `{name}` のインストール元のマーケットプレイス |
| Moving server to `{name}` | サーバーを `{name}` に移行中 |
| Needs version `{name}` or newer | バージョン `{name}` 以降が必要です |
| No cookies were imported from `{name}` | `{name}` から Cookie はインポートされませんでした |
| No old server copy was left on `{name}` | `{name}` に古いサーバーのコピーは残っていませんでした |
| Nothing to update across `{n}` plugins. | `{n}`個のプラグインすべてに更新はありません。 |
| Plugin for {label} | 「{label}」のプラグイン |
| Remove "`{name}`" and all of its threads? This cannot be undone. | 「`{name}`」とそのすべてのスレッドを削除しますか？この操作は元に戻せません。 |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | 「`{name}`」を bb から削除し、その設定、シークレット、保存されたファイル、スケジュールを削除しますか？ソースファイルはディスクに残ります。別のディレクトリに移すには、代わりに新しいパスをインストールしてください。そうすれば設定は保持されます。 |
| Remove "`{name}`" from this project? This cannot be undone. | 「`{name}`」をこのプロジェクトから削除しますか？この操作は元に戻せません。 |
| Remove `{name}` approval | `{name}` の承認を削除 |
| Retry failed updates on `{name}` | `{name}` の失敗した更新を再試行 |
| Retry on `{name}` now | `{name}` で今すぐ再試行 |
| Retry update to `{name}` | `{name}` へのアップデートを再試行 |
| Retry `{name}` update to `{name2}` | `{name}` の `{name2}` へのアップデートを再試行 |
| Retrying the update on `{name}` | `{name}` でアップデートを再試行しています |
| Retrying the update on `{n}` machines | `{n}`台のマシンでアップデートを再試行しています |
| Review the update of `{name}` to `{name2}` | `{name}` の `{name2}` へのアップデートを確認 |
| Revokes `{name}`'s access to this server. {label} | このサーバーへの `{name}` のアクセスを取り消します。{label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | `{name}` でこのコマンドを実行すると、再びオンラインになります。マシンのプロジェクト、環境、履歴は保持されます。 |
| Screenshot `{n}` of `{n2}` | スクリーンショット `{n}`/`{n2}` |
| Server moved to `{name}` | サーバーを `{name}` に移行しました |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | このコンピューターの bb マシンが、古い bb を実行できる bb を `{name}` に追加しました。インストールするとこの bb に置き換わります。 |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | マーケットプレイスは現在 `{name}` を掲載しています。互換性のない変更が含まれている可能性があるため、確認するまで bb はインストールしません。 |
| The marketplace now lists `{name}`. Review it to change the range and update. | マーケットプレイスは現在 `{name}` を掲載しています。確認すると、範囲を変更して更新できます。 |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | 新しいマシンは `{name}` 上の bb サーバーに接続します。新しいマシンが動作し続けられるよう、そのコンピューターの電源を入れたままにしてください。 |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | サーバーはここで動作を続けます。それでも `{name}` でサーバーが起動した場合は、そちらのサーバーを停止してください。 |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | サーバーは `{name}` から `{name2}` に移行しました。古いサーバーのデータは `{name}` に残っており、bb がそこからサーバーを起動しないようロックされています。バックアップとして残すか、新しいサーバーが動作したら削除してください。 |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | `{name}` 上のサーバーを起動しています。応答があり次第、このページで `{name2}` を開きます。 |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | `{name}` 上のサーバーを起動しています。応答があり次第、このページは再接続します。 |
| The server restarted before the move to `{name}` finished, so nothing switched over. | `{name}` への移行が完了する前にサーバーが再起動したため、何も切り替わりませんでした。 |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | このコンピューター（`{name}`）が bb サーバーです。ノートPCやクラウドマシンを追加すると、このサーバーに接続してエージェントを実行します。マシンは「設定 \> マシン」でいつでも管理できます。 |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | 「`{name}`」をアンインストールし、管理対象のファイル、設定、シークレット、保存されたファイル、スケジュールを削除しますか？ |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | `{n}`個の CLI ツールをすべて更新 |
| Update retry requested for `{name}` | `{name}` のアップデートの再試行をリクエストしました |
| Update to `{name}` failed and was rolled back. | `{name}` へのアップデートに失敗し、ロールバックされました。 |
| Updating bb on `{name}` | `{name}` の bb を更新しています |
| Updating `{n}` of `{n2}` | `{n2}`件中`{n}`件を更新しています |
| Value for variable `{n}` | 変数 `{n}` の値 |
| Variable name `{n}` | 変数名 `{n}` |
| View `{name}` update log | `{name}` の更新ログを表示 |
| You, from `{name}` | あなた（`{name}` から） |
| bb couldn’t activate `{name}` and restored `{name2}`. | bb は `{name}` を有効にできず、`{name2}` を復元しました。 |
| bb `{name}` has no changelog in the app. | bb `{name}` にはアプリ内の変更履歴がありません。 |
| {label} Nothing is ready, so bb falls back. | {label} 準備できているものがないため、bb は代替手段を使います。 |
| {label} Test failed: {message} | {label} テストに失敗しました：{message} |
| {label} The `{name}` plugin is not loaded. | {label} `{name}` プラグインが読み込まれていません。 |
| {label} Using `{name}`. | {label} `{name}` を使用しています。 |
| {label} Using `{name}`. Test failed: {message} | {label} `{name}` を使用しています。テストに失敗しました：{message} |
| {message}. The last catalog bb validated is still in use. | {message}。bb が最後に検証したカタログを引き続き使用しています。 |
| `{n}` minutes | `{n}`分 |
| `{n}` new commit on main<br>`{n}` new commits on main | main に `{n}`件の新しいコミット |
| `{n}` of `{n2}` machines | `{n2}`台中`{n}`台のマシン |
| `{n}` other machines have nothing to update | 他の `{n}`台のマシンには更新がありません |
| `{n}` skipped | `{n}`件をスキップ |
| `{n}` skipped (`{name}`) | `{n}`件をスキップ（`{name}`） |
| `{n}` skipped (`{name}` and `{name2}`) | `{n}`件をスキップ（`{name}`、`{name2}`） |
| `{n}` skipped (`{name}` and `{n2}` more) | `{n}`件をスキップ（`{name}` ほか `{n2}`件） |
| `{n}` unarchived threads on this machine: | このマシン上のアーカイブされていないスレッド `{n}`件： |
| `{n}` variable found.<br>`{n}` variables found. | `{n}`個の変数が見つかりました。 |
| `{name}` (from bb) | `{name}`（bb から） |
| `{name}` (listed by the marketplace) | `{name}`（マーケットプレイスの掲載） |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}`（タグ `{name2}`vX.Y.Z） |
| `{name}` authorization code | `{name}` の認可コード |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | `{name}` が引き継ぎを確認できなかったため、このサーバーは稼働を続けますが読み取り専用です。bb は確認を続け、`{name}` が応答し次第、移行を完了します。 |
| `{name}` is available outside the version range `{name2}` this plugin follows. | `{name}` は、このプラグインが従うバージョン範囲 `{name2}` の外で利用できます。 |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` は新しいサーバーに切り替わっています。準備ができ次第、このページで開きます。 |
| `{name}` isn’t compatible with this bb | `{name}` はこの bb と互換性がありません |
| `{name}` isn’t compatible with this bb. | `{name}` はこの bb と互換性がありません。 |
| `{name}` screenshot `{n}` | `{name}` のスクリーンショット `{n}` |
| `{name}` setup log copied | `{name}` のセットアップログをコピーしました |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | `{name}` · `{n}`個の Cookie をインポート済み |
| `{name}` — Previous version and data restored. | `{name}` — 以前のバージョンとデータを復元しました。 |
| `{name}` — already installed | `{name}` — インストール済み |
| `{name}`'s GitHub avatar | `{name}` の GitHub アバター |
| `{name}`'s avatar | `{name}` のアバター |
| `{name}`, automatically | `{name}`、自動 |
| · subdirectory `{name}` | · サブディレクトリ `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} テスト：`{name2}` から「`{name}`」（`{n}` ms）。 |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} `{name}` を使用しています。テスト：`{name3}` から「`{name2}`」（`{n}` ms）。 |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} 準備できているものがないため、bb は代替手段を使います。テストに失敗しました：{message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} `{name}` プラグインが読み込まれていません。テストに失敗しました：{message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | サーバーは `{name}` から `{name2}` に移行しました。古いサーバーのデータは `{name}` に残っており、bb がそこからサーバーを起動しないようロックされています。バックアップとして残すか、新しいサーバーが動作したら削除してください。削除するには `{name}` がオンラインである必要があります。 |
| Plugin for `{name}` code blocks | `{name}` コードブロックのプラグイン |
| Plugin for .`{name}` files | .`{name}` ファイルのプラグイン |
| Address and search bar (`{name}`) | アドレス・検索バー（`{name}`） |
| Find in page (`{name}`) | ページ内を検索（`{name}`） |
| The browser could not reach `{name}`. Start the server, then reload. | ブラウザーが `{name}` に接続できませんでした。サーバーを起動してから再読み込みしてください。 |
| Toggle sidebar (`{name}`) | サイドバーの表示を切り替え（`{name}`） |
| BB request timed out after `{n}` seconds. | bb へのリクエストが`{n}`秒でタイムアウトしました。 |
| BB request timed out after `{n}` ms. | bb へのリクエストが `{n}` ms でタイムアウトしました。 |
| Blocked by the "`{name}`" plugin: {message} | プラグイン「`{name}`」によってブロックされました：{message} |
| {message} Disable that plugin to continue. | {message} 続行するには、そのプラグインを無効にしてください。 |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | 未使用のキャッシュ済みプラグインバージョンを`{n}`件削除しました。 |
| Freed `{n}` B | `{n}` B を解放しました |
| Freed `{n}` KB | `{n}` KB を解放しました |
| Freed `{n}` MB | `{n}` MB を解放しました |
| Freed `{n}` GB | `{n}` GB を解放しました |
| Failed to open target: HTTP `{n}` | アプリを開けませんでした：HTTP `{n}` |
| Request failed with status `{n}` | リクエストに失敗しました（ステータス `{n}`） |
| The clipboard image request failed with `{n}` | クリップボード用の画像のリクエストが `{n}` で失敗しました |
| Name must be `{n}` characters or fewer. | 名前は`{n}`文字以内にしてください。 |
| `{name}` (`{n}`MB) is too large to upload over this connection | `{name}`（`{n}` MB）は大きすぎるため、この接続ではアップロードできません |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | `{name}` は `{n}` MB で、添付ファイルの上限 `{n2}` MB を超えています |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | 親スレッドがある`{n}`件のスレッドに適用 |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | `{n}`分間どのスレッドも実行されなかったら更新 |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | `{n}`分間どのスレッドも実行されなかったら更新（`{n2}`件実行中） |
| `{n}` threads are running. Updating restarts bb and interrupts them. | `{n}`件のスレッドが実行中です。アップデートすると bb が再起動し、スレッドは中断されます。 |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | `{n}`件のスレッドが実行中です。アップデートすると bb が再起動し、アップデート後にスレッドは再開されます。 |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | `{name}`（`{name2}`）が動作しなくなったため、bb は代わりに「{label}」のヘッダーを表示しました。 |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | `{name}`（`{name2}`）が動作しなくなったため、bb は代わりに「{label}」を表示しました。 |
| The `{name}` plugin's thread list stopped working. | プラグイン `{name}` のスレッド一覧が動作しなくなりました。 |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | プラグイン `{name}` のスレッド一覧が動作しなくなりました。再読み込みするまで「{label}」を表示します。 |
| The `{name}` plugin's composer stopped working. | プラグイン `{name}` の入力欄が動作しなくなりました。 |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | プラグイン `{name}` の入力欄が動作しなくなりました。再読み込みするまで「{label}」を表示します。 |
| Command exited with code `{n}` | コマンドがコード `{n}` で終了しました |
| Command exited after signal `{name}` | コマンドがシグナル `{name}` で終了しました |
| Couldn't set up `{name}` on `{name2}`. | `{name2}` で `{name}` をセットアップできませんでした。 |
| That folder no longer exists on `{name}`. | そのフォルダーは `{name}` にもう存在しません。 |
| Use an existing folder on `{name}` | `{name}` の既存のフォルダーを使用 |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | `{name}` にはまだこのプロジェクトがありません。取得方法を選んでください（この操作は1回だけです）。 |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | `{name}` にはまだこのプロジェクトがありません。`{name}` のプロジェクトフォルダーを指定してください（この操作は1回だけです）。 |
| Show threads under `{name}` | 「`{name}`」のスレッドを表示 |
| Hide threads under `{name}` | 「`{name}`」のスレッドを非表示 |
| Needs update · daemon protocol `{n}` · server protocol 297 | アップデートが必要 · デーモンのプロトコル `{n}` · サーバーのプロトコル 297 |
| `{name}` has no model to use yet | `{name}` にはまだ使用できるモデルがありません |
| `{name}` input control crashed. | `{name}` の入力コントロールがクラッシュしました。 |
| `{name}` needs its plugin's control | `{name}` にはプラグインのコントロールが必要です |
| `{name}` needs its plugin's control. | `{name}` にはプラグインのコントロールが必要です。 |
| Choose at least `{n}` options. | `{n}`個以上のオプションを選んでください。 |
| Choose at most `{n}` options. | オプションは`{n}`個までにしてください。 |
| Enter at least `{n}` characters. | `{n}`文字以上入力してください。 |
| Enter at most `{n}` characters. | `{n}`文字以内で入力してください。 |
| Enter a value of at least `{n}`. | `{n}`以上の値を入力してください。 |
| Enter a value of at most `{n}`. | `{n}`以下の値を入力してください。 |
| Source: `{n}` selected | ソース：`{n}`件選択 |
| `{n}` updates available | `{n}`件のアップデートがあります |
| Enter a value of at least -`{n}`. | -`{n}`以上の値を入力してください。 |
| Enter a value of at most -`{n}`. | -`{n}`以下の値を入力してください。 |
| Last used `{n}`m ago | 最終使用：`{n}`分前 |
| Last used `{n}`h ago | 最終使用：`{n}`時間前 |
| Last used `{n}`d ago | 最終使用：`{n}`日前 |
| Last moved `{n}`m ago | 最終移動：`{n}`分前 |
| Last moved `{n}`h ago | 最終移動：`{n}`時間前 |
| Last moved `{n}`d ago | 最終移動：`{n}`日前 |
| Last moved `{n}`m ago · `{n2}` moving | 最終移動：`{n}`分前 · 移動中：`{n2}`件 |
| Last moved `{n}`h ago · `{n2}` moving | 最終移動：`{n}`時間前 · 移動中：`{n2}`件 |
| Last moved `{n}`d ago · `{n2}` moving | 最終移動：`{n}`日前 · 移動中：`{n2}`件 |
| scanned `{n}`m ago | `{n}`分前にスキャン済み |
| scanned `{n}`h ago | `{n}`時間前にスキャン済み |
| scanned `{n}`d ago | `{n}`日前にスキャン済み |
| Offline · last seen `{n}`m ago | オフライン · 最終オンライン：`{n}`分前 |
| Offline · last seen `{n}`h ago | オフライン · 最終オンライン：`{n}`時間前 |
| Offline · last seen `{n}`d ago | オフライン · 最終オンライン：`{n}`日前 |
| Last moved just now · `{n}` moving | 最終移動：たった今 · 移動中：`{n}`件 |
| `{n}` KB | `{n}` KB |
| `{n}` MB | `{n}` MB |
| `{n}` GB | `{n}` GB |
| `{n}` TB | `{n}` TB |
| `{n}` B free | 空き `{n}` B |
| `{n}` KB free | 空き `{n}` KB |
| `{n}` MB free | 空き `{n}` MB |
| `{n}` GB free | 空き `{n}` GB |
| `{n}` TB free | 空き `{n}` TB |
| `{n}` B freed | `{n}` B を解放しました |
| `{n}` KB freed | `{n}` KB を解放しました |
| `{n}` MB freed | `{n}` MB を解放しました |
| `{n}` GB freed | `{n}` GB を解放しました |
| `{n}` TB freed | `{n}` TB を解放しました |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | `{n2}`件のスレッドに `{n}` B |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | `{n2}`件のスレッドに `{n}` KB |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | `{n2}`件のスレッドに `{n}` MB |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | `{n2}`件のスレッドに `{n}` GB |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | `{n2}`件のスレッドに `{n}` TB |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | `{n2}`個の開発インスタンスに `{n}` B |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | `{n2}`個の開発インスタンスに `{n}` KB |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | `{n2}`個の開発インスタンスに `{n}` MB |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | `{n2}`個の開発インスタンスに `{n}` GB |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | `{n2}`個の開発インスタンスに `{n}` TB |
| Moved `{n}`m ago · `{n2}` B | `{n}`分前に移動 · `{n2}` B |
| Moved `{n}`h ago · `{n2}` B | `{n}`時間前に移動 · `{n2}` B |
| Moved `{n}`d ago · `{n2}` B | `{n}`日前に移動 · `{n2}` B |
| Moved just now · `{n}` B | たった今移動 · `{n}` B |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | `{n}`件のスレッド · `{n2}` B |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | `{n}`件一致 · `{n2}` B |
| Moved `{n}`m ago · `{n2}` KB | `{n}`分前に移動 · `{n2}` KB |
| Moved `{n}`h ago · `{n2}` KB | `{n}`時間前に移動 · `{n2}` KB |
| Moved `{n}`d ago · `{n2}` KB | `{n}`日前に移動 · `{n2}` KB |
| Moved just now · `{n}` KB | たった今移動 · `{n}` KB |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | `{n}`件のスレッド · `{n2}` KB |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | `{n}`件一致 · `{n2}` KB |
| Moved `{n}`m ago · `{n2}` MB | `{n}`分前に移動 · `{n2}` MB |
| Moved `{n}`h ago · `{n2}` MB | `{n}`時間前に移動 · `{n2}` MB |
| Moved `{n}`d ago · `{n2}` MB | `{n}`日前に移動 · `{n2}` MB |
| Moved just now · `{n}` MB | たった今移動 · `{n}` MB |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | `{n}`件のスレッド · `{n2}` MB |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | `{n}`件一致 · `{n2}` MB |
| Moved `{n}`m ago · `{n2}` GB | `{n}`分前に移動 · `{n2}` GB |
| Moved `{n}`h ago · `{n2}` GB | `{n}`時間前に移動 · `{n2}` GB |
| Moved `{n}`d ago · `{n2}` GB | `{n}`日前に移動 · `{n2}` GB |
| Moved just now · `{n}` GB | たった今移動 · `{n}` GB |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | `{n}`件のスレッド · `{n2}` GB |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | `{n}`件一致 · `{n2}` GB |
| Moved `{n}`m ago · `{n2}` TB | `{n}`分前に移動 · `{n2}` TB |
| Moved `{n}`h ago · `{n2}` TB | `{n}`時間前に移動 · `{n2}` TB |
| Moved `{n}`d ago · `{n2}` TB | `{n}`日前に移動 · `{n2}` TB |
| Moved just now · `{n}` TB | たった今移動 · `{n}` TB |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | `{n}`件のスレッド · `{n2}` TB |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | `{n}`件一致 · `{n2}` TB |
| `{n}` day<br>`{n}` days | `{n}`日 |
| `{n}` week<br>`{n}` weeks | `{n}`週間 |
| `{n}` year<br>`{n}` years | `{n}`年 |
| `{n}` worktree<br>`{n}` worktrees | `{n}`個のワークツリー |
| `{n}` instance<br>`{n}` instances | `{n}`個のインスタンス |
| `{n}` development instance<br>`{n}` development instances | `{n}`個の開発インスタンス |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | `{n}`件の未コミットの変更 |
| `{n}` commit on no branch<br>`{n}` commits on no branch | どのブランチにもないコミット `{n}`件 |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | 未コミットの変更 `{n}`件 · どのブランチにもないコミット `{n2}`件 |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | `{n}`個の作業コピーを削除 |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | `{n}`個のワークツリーを削除 |
| Remove all `{n}` | `{n}`件すべて削除 |
| Keep the `{n}` with changes | 変更のある`{n}`件を残す |
| `{n}` storage action completed<br>`{n}` storage actions completed | `{n}`件のストレージ操作が完了しました |
| `{n}` instance deleted<br>`{n}` instances deleted | `{n}`個のインスタンスを削除しました |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | `{n}`個のインスタンスを削除 · {label} を解放 |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | 最終確認：{label} · アーカイブ `{n}`件 · コールドストレージへ移動 `{n2}`件 · 削除 `{n3}`件 |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | 最終確認：{label} · アーカイブ `{n}`件 · コールドストレージへ移動 `{n2}`件 · 削除 `{n3}`件 · 失敗 `{n4}`件 |
| Nothing moved yet · `{n}` moving | まだ何も移動されていません · 移動中：`{n}`件 |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | クリアできません：作業コピー `{name}` は開いたままの環境に属しています。先にその環境を削除してください。 |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | クリアできません：作業コピー `{name}` は「`{name2}`」がまだ使用しています。先にその作業をアーカイブするか移動してください。 |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | クリアできません：作業コピー `{name}` は「`{name2}`」とほか`{n}`件のスレッドがまだ使用しています。先にその作業をアーカイブするか移動してください。 |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | アーカイブ済みスレッド`{n}`件から、サイズを問わず保存済みファイルをクリアします。ピン留め中と実行中のスレッドはスキップされます。会話とアップロードした添付ファイルは残ります。 |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | アーカイブ済みスレッド`{n}`件から10 MB以上のファイルを削除します。それより小さいファイルと会話履歴は残ります。ピン留め中のスレッドはスキップされます。この操作は元に戻せません。 |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | データベース、ログ、スレッドファイルを削除します。ソースの作業コピーは残ります。前回のスキャンで実行中だった開発サーバー`{n}`件を先に停止します。この操作は元に戻せません。 |
| Delete `{name}` from cold storage permanently | 「`{name}`」をコールドストレージから完全に削除 |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | `{n}`個の大きなファイル（{label}）を削除しますか？ |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | このマシンのアーカイブ済みスレッド`{n}`件から保存済みファイル {label} を削除します。会話とアップロードした添付ファイルは残ります。ピン留め中と実行中のスレッドはスキップされます。この操作は元に戻せません。 |
| Free up {label} from archived threads | アーカイブ済みスレッドから {label} を解放 |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | 未コミットの変更が`{n}`件あるため、残しています |
| No threads in cold storage match “`{name}`”. | 「`{name}`」に一致するコールドストレージのスレッドはありません。 |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | 残っている`{n}`個の作業コピー（{label}）を削除しますか？ |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | `{n}`個の開発インスタンス（{label}）を削除しますか？ |
| Remove {label} of orphaned storage? | 孤立したストレージ {label} を削除しますか？ |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | `{n}`個のワークツリー（{label}）を削除しますか？ |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | {label}使われていない`{n}`個のワークツリー（{label2}）を削除しますか？ |
| Remove “`{name}`” anyway ({label})? | それでも「`{name}`」（{label}）を削除しますか？ |
| Stop and remove “`{name}`” ({label})? | 「`{name}`」（{label}）を停止して削除しますか？ |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | ソースの作業コピーがなくなった \~/.bb-dev の開発インスタンス`{n}`件。そこからまだ実行中のサーバーは削除前に停止されます。 |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | アーカイブ済みスレッド`{n2}`件に10 MB以上のファイルが`{n}`件あります。それより小さいファイルと会話履歴は残ります。 |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | アーカイブ済みスレッド`{n2}`件のストレージに10 MB以上のファイルが`{n}`件あります。削除してもレポートなどの小さいファイルは残り、会話履歴にも影響しません。 |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | そのうち`{n}`件に未コミットの変更があり、削除すると失われます。ブランチは残ります。この操作は元に戻せません。 |
| · `{n}` with uncommitted changes | · 未コミットの変更あり：`{n}`件 |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | 「`{name}`」は完全に削除されます。タスクの説明にある参照も削除されます。この操作は元に戻せません。 |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | 「`{name}`」はこのタスクに表示されなくなります。スレッド自体は削除されません。bb tasks attach で再び関連付けられます。 |
| Delete folder “`{name}`”? | フォルダー「`{name}`」を削除しますか？ |
| Delete label “`{name}`”? | ラベル「`{name}`」を削除しますか？ |
| Folder “`{name}`” was already deleted. | フォルダー「`{name}`」はすでに削除されています。 |
| Could not load the folder's contents: {message} | フォルダーの内容を読み込めませんでした：{message} |
| Sub-task of `{name}`-`{n}`… | `{name}`-`{n}` のサブタスク… |
| `{n}` agents | `{n}`個のエージェント |
| `{n}` agents working | `{n}`個のエージェントが作業中 |
| `{n}` labels | `{n}`個のラベル |
| `{n}` open tasks | `{n}`件の未完了タスク |
| Worktree · `{name}` · `{name2}` | ワークツリー · `{name}` · `{name2}` |
| Worktree · `{name}` · default | ワークツリー · `{name}` · デフォルト |
| Worktree · default · `{name}` | ワークツリー · デフォルト · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | プルリクエスト #`{n}`：`{name}`（オープン） |
| Pull request #`{n}`: `{name}` (Draft) | プルリクエスト #`{n}`：`{name}`（下書き） |
| Pull request #`{n}`: `{name}` (Merged) | プルリクエスト #`{n}`：`{name}`（マージ済み） |
| Pull request #`{n}`: `{name}` (Closed) | プルリクエスト #`{n}`：`{name}`（クローズ） |
| Over the 25 MB attachment limit (`{n}` MB) | 添付ファイルの上限 25 MB を超えています（`{n}` MB） |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | コメントは投稿されましたが、`{n}`件の添付ファイルをアップロードできませんでした。下で再試行してください。 |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | `{n}`件のタスクで使われています。削除するとそれらのタスクから外れます。 |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | `{n}`件のプロジェクトが最上位に移動します。タスクは削除されません。 |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | `{n}`件のサブフォルダーが最上位に移動します。タスクは削除されません。 |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | `{n}`件のプロジェクトと`{n2}`件のサブフォルダーが最上位に移動します。タスクは削除されません。 |
| Could not create a note: {message} | メモを作成できませんでした：{message} |
| Could not delete `{name}`: {message} | `{name}` を削除できませんでした：{message} |
| Could not move `{name}`: {message} | `{name}` を移動できませんでした：{message} |
| Could not reorder files: {message} | ファイルを並べ替えられませんでした：{message} |
| Could not save a copy: {message} | コピーを保存できませんでした：{message} |
| Moved `{name}`, but could not preserve its drop position: {message} | `{name}` を移動しましたが、ドロップした位置を保持できませんでした：{message} |
| Invalid vault path: `{name}` | 無効な保管庫のパス：`{name}` |
| Changes · `{n}` worktrees | 変更 · `{n}`個のワークツリー |
| All changes: `{n}` file<br>All changes: `{n}` files | すべての変更：`{n}`個のファイル |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | すべての変更：`{n}`個のファイル、+`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | `{n}`個のワークツリーのすべての変更：`{n2}`個のファイル |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | `{n}`個のワークツリーのすべての変更：`{n2}`個のファイル、+`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | 変更されたファイル：{label}、`{n}`個のファイル |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | 変更されたファイル：{label}、`{n}`個のファイル、+`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | 変更されたファイル：{label}、`{n}`個のファイル、一時停止中 `{n2}`件 |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | 変更されたファイル：{label}、`{n}`個のファイル、+`{n2}` -`{n3}`、一時停止中 `{n4}`件 |
| Couldn't refresh: {message}. Showing the last known status. | 更新できませんでした：{message}。最後に確認できた状態を表示しています。 |
| No local changes relative to `{name}`. | `{name}` と比べてローカルの変更はありません。 |
| Show image preview for `{name}` | `{name}` の画像プレビューを表示 |
| Show raw SVG diff for `{name}` | `{name}` の SVG の元の差分を表示 |
| `{n}` more file not shown<br>`{n}` more files not shown | ほか`{n}`個のファイルは表示されていません |
| Open BB thread `{name}` | BB スレッド `{name}` を開く |
| No open pull requests in `{name}`. | `{name}` にオープンなプルリクエストはありません。 |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | GitHub CLI が GitHub に接続できませんでした。ネットワークまたはキーチェーンを確認してください。プラグインは自動で再試行します。（{message}） |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | GitHub CLI を利用できないか、認証されていません。cli.github.com からインストールし、\`gh auth login\` を実行してから、プラグインを再読み込みしてください。（{message}） |
| `{n}` pull request<br>`{n}` pull requests | `{n}`件のプルリクエスト |
| `{n}` failing | `{n}`件失敗 |
| `{n}` running | `{n}`件実行中 |
| `{n}` uploading | `{n}`件アップロード中 |
| · `{n}` passed | · 成功 `{n}`件 |
| · `{n}` passed, `{n2}` failed | · 成功 `{n}`件、失敗 `{n2}`件 |
| · `{n}` passed, `{n2}` pending | · 成功 `{n}`件、保留中 `{n2}`件 |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · 成功 `{n}`件、失敗 `{n2}`件、保留中 `{n3}`件 |
| · `{n}` paused | · 一時停止中 `{n}`件 |
| Couldn't load automation: {message} | オートメーションを読み込めませんでした：{message} |
| Failed to delete automation: {message} | オートメーションを削除できませんでした：{message} |
| Failed to run automation: {message} | オートメーションを実行できませんでした：{message} |
| Failed to update automation: {message} | オートメーションを更新できませんでした：{message} |
| Failed to pause automation: {message} | オートメーションを一時停止できませんでした：{message} |
| Failed to resume automation: {message} | オートメーションを再開できませんでした：{message} |
| No automations match "`{name}`" | 「`{name}`」に一致するオートメーションはありません |
| No automations match "`{name}`" with these filters. | これらのフィルターで「`{name}`」に一致するオートメーションはありません。 |
| Working directory: \~`{name}` | 作業ディレクトリ：\~`{name}` |
| Working directory: /`{name}` | 作業ディレクトリ：/`{name}` |
| `{n}` env var<br>`{n}` env vars | `{n}`個の環境変数 |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | `{n}`個の環境変数：`{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` / `{n3}` |
| Agents in `{name}`, and nowhere else. | `{name}` のエージェントのみ。 |
| Imported `{n}`. | `{n}`件をインポートしました。 |
| `{n}` of `{n2}` tools. | `{n2}`個中`{n}`個のツール。 |
| The sign-ins could not be read: {message} | サインイン情報を読み取れませんでした：{message} |
| Threads that use this account switch to `{name}`. | このアカウントを使うスレッドは `{name}` に切り替わります。 |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | このサーバーは `{name}` 上のスレッドから起動されました。オンにすると、下のアカウントを使う代わりに Claude と Codex のリクエストをそのプールに送ります。 |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | `{name}` には現在使えるアカウントがないため、何も送信されていません。リクエストは各プロバイダー自身の認証情報にフォールバックします。 |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | Claude と Codex のリクエストは `{name}` のプールに送られます。オンの間、このサーバーのアカウントは使われません。 |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | Claude のリクエストは `{name}` のプールに送られます。Codex にはそこにアカウントがないため、そのリクエストは自身の認証情報にフォールバックします。 |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | Codex のリクエストは `{name}` のプールに送られます。Claude にはそこにアカウントがないため、そのリクエストは自身の認証情報にフォールバックします。 |
| Image `{n}` | イメージ `{n}` |
| Image `{n}` name | イメージ `{n}` の名前 |
| Preset `{n}` name | プリセット `{n}` の名前 |
| Preset `{n}` CPU | プリセット `{n}` の CPU |
| Preset `{n}` memory MiB | プリセット `{n}` のメモリ（MiB） |
| Image `{n}` Dockerfile | イメージ `{n}` の Dockerfile |
| Image `{n}` Modal image ID | イメージ `{n}` の Modal イメージ ID |
| Image `{n}` source | イメージ `{n}` のソース |
| Copy share URL for port `{n}` | 共有中のポート `{n}` の URL をコピー |
| Revoke all (`{n}`) shared ports on `{name}` | `{name}` の共有中のポートをすべて取り消す（`{n}`） |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | `{name}` アカウントのデバイス数が上限に達しました。このスマートフォンをペアリングするには、使わなくなったデバイスをダッシュボードで取り消してください。 |
| · `{n}` viewing remotely | · リモートで閲覧中：`{n}` |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | ホスト `{name}` は削除されました。この共有を整理するには \`bb connect unexpose `{n}` --host `{name}`\` を実行してください。 |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | ホスト「`{name}`」（`{name2}`）のポート `{n}` を共有できません：このホストには bb connect のマシン認証情報がありません。設定 \> マシン の Connect から登録してください。 |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | ホスト「`{name}`」（`{name2}`）のポート `{n}` を共有できません：このホストは現在接続されていません。ホストをオンラインにしてから、もう一度お試しください。 |
| Failed to send to main thread: {message} | メインのスレッドに送信できませんでした：{message} |
| Failed to start side chat: {message} | サイドチャットを開始できませんでした：{message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | bb に `{name}` のプライベートな HTTPS アドレスを割り当てます。開けるのは tailnet 上のデバイスだけです。 |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | 共有フォルダーの代わりに、`{name}` の専用ワークツリーをこのスレッドに用意します。そのリポジトリのデフォルトブランチから作成し、スレッドのブランチと同じ名前を付けます |
| History unavailable: {message} | 履歴を利用できません：{message} |
| Starred `{n}`m ago | スター付き：`{n}`分前 |
| Starred `{n}`h ago | スター付き：`{n}`時間前 |
| Starred `{n}`d ago | スター付き：`{n}`日前 |
| Used `{n}`m ago | 使用：`{n}`分前 |
| Used `{n}`h ago | 使用：`{n}`時間前 |
| Used `{n}`d ago | 使用：`{n}`日前 |
| PDF request failed with status `{n}`. | PDF のリクエストがステータス `{n}` で失敗しました。 |
| The registry could not be reached: {message} | レジストリに接続できませんでした：{message} |
| Showing a saved copy. The registry could not be reached: {message} | 保存済みのコピーを表示しています。レジストリに接続できませんでした：{message} |
| `{n}` tokens | `{n}`トークン |
| `{n}` / `{n2}` tokens | `{n}` / `{n2}`トークン |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | その他、タスク：`{n}`件の未完了タスク |
| Building the `{name}` Modal image (first launch)… | Modal イメージ `{name}` をビルドしています（初回起動）… |
| Preparing the `{name}` Modal image… | Modal イメージ `{name}` を準備しています… |
| Using the `{name}` Modal image… | Modal イメージ `{name}` を使用しています… |
| Codex authorization failed (HTTP `{n}`). Start again. | Codex の認可に失敗しました（HTTP `{n}`）。最初からやり直してください。 |
| Codex token exchange failed (HTTP `{n}`). Start again. | Codex のトークン交換に失敗しました（HTTP `{n}`）。最初からやり直してください。 |
| Listening for OpenRouter OAuth callback on `{name}` | `{name}` で OpenRouter の OAuth コールバックを待っています |
| An agent in this thread wants to use `{name}`. | このスレッドのエージェントが `{name}` を使おうとしています。 |
| It goes to `{name}` only; the agent never sees it. | 送信先は `{name}` だけです。エージェントには見えません。 |
| This directory belongs to environment `{name}`; reuse that environment instead. | このフォルダーは環境 `{name}` に属しています。その環境を再利用してください。 |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | このアドレスでは Tailscale Funnel がオンのため、インターネット上の誰でも bb にアクセスできます。\`tailscale funnel --https=`{n}` off\` でオフにしてください。 |
| `{n}` checkouts couldn’t be removed. First error: {message} | `{n}`個の作業コピーを削除できませんでした。最初のエラー：{message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | 各エントリーは「owner/repo」の形式にしてください。無効：`{name}` |
| bb cloud answered HTTP `{n}` | bb cloud が HTTP `{n}` を返しました |
| Path does not exist: `{name}` | パスが存在しません：`{name}` |
| Path is not a git repository: `{name}` | パスが Git リポジトリではありません：`{name}` |
| Environment not found: `{name}` | 環境が見つかりません：`{name}` |
| Folder path no longer exists: `{name}` | フォルダーのパスはもう存在しません：`{name}` |
| GitHub rate limit: retry after `{name}` | GitHub のレート制限：`{name}` 以降に再試行してください |
| gh pr view timed out after `{n}`ms | gh pr view が `{n}` ミリ秒でタイムアウトしました |
| gh api graphql timed out after `{n}`ms | gh api graphql が `{n}` ミリ秒でタイムアウトしました |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes は 0 から `{n}` までの整数にしてください。現在の値：`{name}` |
| Kimi Code device token request failed with status `{n}` | Kimi Code のデバイストークンの要求がステータス `{n}` で失敗しました |
| Kimi Code device token request failed (status `{n}`) | Kimi Code のデバイストークンの要求に失敗しました（ステータス `{n}`） |
| Meta device token request failed with status `{n}` | Meta のデバイストークンの要求がステータス `{n}` で失敗しました |
| OpenAI Codex device auth failed with status `{n}` | OpenAI Codex のデバイス認可がステータス `{n}` で失敗しました |
| Its tools are named `{name}`\_\_\<tool\>. | ツール名は `{name}`\_\_\<tool\> になります。 |
| Now `{name}`. Its sign-in is forgotten. | 現在は `{name}` です。サインイン情報は消去されます。 |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | プロジェクト `{name}`。コピーされるのは定義だけです。キーはコピーされず、何も実行されません。 |
| its stored header (`{name}`), its sign-in, its switches | 保存済みのヘッダー（`{name}`）、サインイン情報、スイッチ |
| its stored headers (`{name}`), its sign-in, its switches | 保存済みのヘッダー（`{name}`）、サインイン情報、スイッチ |
| its stored header (`{name}`), its switches | 保存済みのヘッダー（`{name}`）とスイッチ |
| its stored headers (`{name}`), its switches | 保存済みのヘッダー（`{name}`）とスイッチ |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | アドレスのパスに「`{name}`」が含まれており、認証情報のように見えます。アドレスの一部として保存・表示されることになります。キーは入力するヘッダーに設定してください。 |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | アドレスに「`{name}`」が含まれており、認証情報のように見えます。アドレスの一部として保存・表示されることになります。キーは入力するヘッダーに設定してください。 |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`：アドレスのパスに「`{name2}`」が含まれており、認証情報のように見えます。アドレスの一部として保存・表示されることになります。キーは入力するヘッダーに設定してください。 |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`：アドレスに「`{name2}`」が含まれており、認証情報のように見えます。アドレスの一部として保存・表示されることになります。キーは入力するヘッダーに設定してください。 |
| `{n}` keys, which you enter next | `{n}` 個のキー（次に入力します） |
| `{n}` new keys, which you enter next | `{n}` 個の新しいキー（次に入力します） |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/ja/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | 「`{name}`」の CSV プレビュー |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` はオフラインです。前回の更新内容を表示しています。 |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` はオフラインです。再接続すると使用量が更新されます。 |
| Open `{name}` | the link over a thread's row in the sidebar | スレッド「`{name}`」を開く |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | スレッド「`{name}`」を開く（未送信の下書きあり） |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | 「`{name}`」セクションに新しいスレッド |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | 「`{name}`」セクションの操作 |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | マシン「`{name}`」を開く |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | マシン「`{name}`」の操作 |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | マシン「`{name}`」のトークンをローテーション |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | プロジェクト「`{name}`」の設定を開く |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | プロジェクト「`{name}`」の操作 |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | プロジェクト「`{name}`」を並べ替え |
| `{name}` actions | a folder's row on a project's settings page | フォルダー「`{name}`」の操作 |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | マシン「`{name}`」の作業コピーの操作 |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」の操作 |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」を有効にする |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」を無効にする |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」の設定 |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」の詳細を開く |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | マシン：`{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | プロジェクト「`{name}`」の準備済みワークツリー |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | マシン「`{name2}`」上のプロジェクト「`{name}`」の準備済みワークツリー |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | プロジェクト「`{name}`」の準備済みワークツリー：フォルダー「`{name2}`」のワークツリー |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | マシン「`{name2}`」上のプロジェクト「`{name}`」の準備済みワークツリー：フォルダー「`{name3}`」のワークツリー |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | 使用量を取得するマシン：`{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` のすべてのアカウントの使用量 |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` の `{name2}` の使用量 |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | アカウント「`{name}`」を並べ替え |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | アカウント「`{name}`」を開く |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | アカウント「`{name}`」の操作 |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | アカウント「`{name}`」の詳細を開く |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | アカウント「`{name}`」を削除しますか？ |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | アカウント「`{name}`」にもう一度サインイン |
| Open `{name}` | an MCP connection's row | MCP 接続「`{name}`」を開く |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキル「`{name}`」の操作 |
| Enable `{name}` | an automation's row and the header of its page | オートメーション「`{name}`」を有効にする |
| Disable `{name}` | an automation's row and the header of its page | オートメーション「`{name}`」を無効にする |
| Enable `{name}`. {label} | an automation's row and the header of its page | オートメーション「`{name}`」を有効にする。{label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | オートメーション「`{name}`」を無効にする。{label} |
| `{name}` actions | an automation's row and the header of its page | オートメーション「`{name}`」の操作 |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」の詳細を開く |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」の詳細を見る |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」をインストール |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」をインストール（{label}） |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」はインストール済み |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」はインストール済み（{label}） |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」のインストールをキャンセル |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」のインストールをキャンセルしています |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」をインストールしています。クリックするとキャンセルします。 |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」のインストールをキャンセルしています |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキル「`{name}`」の詳細を見る |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 「`{name}`」を新しい bb スキルとしてフォーク |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 「`{name}`」をフォーク |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 「`{name}`」を並べ替え |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 「`{name}`」をサイドバーに表示 |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 「`{name}`」をフッターに表示 |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 「`{name}`」をフッターに追加 |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 「`{name}`」をフッターから削除 |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` がインストールされていません |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` のアップデートが必要です |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` をインストール |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` を更新 |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | マーケットプレイス「`{name}`」を有効にする |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | マーケットプレイス「`{name}`」を更新 |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | マーケットプレイス「`{name}`」を削除 |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキルのパスをコピー：`{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | `{name}` を新しいタブで開く |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 読み取るプロバイダー：`{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | `{name}` に同梱 |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 提供 `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | `{name}` を読み込めませんでした。 |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキル「`{name}`」を読み込み中 |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキル「`{name}`」は BB Official です |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキル「`{name}`」は {label} で共有されています |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキル「`{name}`」は {label} からインポートされました |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキル「`{name}`」はプラグイン「`{name2}`」に同梱され、{label} が読み取ります |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | スキル「`{name}`」はプラグイン「`{name2}`」（{label} のプラグイン）に同梱されています |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」を無効にする（エラー、停止中） |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」を無効にする（互換性なし、停止中） |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」を無効にする（見つからない、停止中） |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」をオンにする |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | プラグイン「`{name}`」をオフにする |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | マーケットプレイス「`{name}`」を追加しました |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | マーケットプレイス「`{name}`」を削除しますか？ |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | タブ「`{name}`」の操作 |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | タブ「`{name}`」を閉じる |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | 「`{name}`」を折りたたむ |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | 送信元：`{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 完了 |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 失敗 |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 中断されました |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 対応が必要 |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` あなたに割り当て |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 割り当て解除 |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | 配信済み：`{name}` の結果 |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | 続行先：`{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`秒後 |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`分後 |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`時間後 |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`日後 |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`回目 |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` に再試行 |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 明日 `{name}` に再試行 |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` に再開 |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 明日 `{name}` に再開 |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}` が保留中 · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | 質問「`{name}`」への回答 |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | `{name}` で開く |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | `{name}` で開く |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | `{name}` で開く |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | `{name}` に切り替え |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | `{name}` が切断されました |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}` を実行中 |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}` を実行しました |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | フォールバック：`{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 再接続しています… `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` は自動的に拒否されました |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP サーバー「`{name}`」に再度サインインする必要があります |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | エージェントは `{name}` を適用しませんでした |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` は前のセッションを復元できませんでした。エージェント内の履歴なしで新しいセッションを続行します。 |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` はモデルに表示されませんでした |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | UserPromptSubmit フックによってプロンプトがブロックされました：`{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | プランモードを終了できませんでした：`{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 未処理の `{name}` イベント |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | プロバイダー「`{name}`」が予期せず終了しました（コード `{name2}`） |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | プロバイダー「`{name}`」が予期せず終了しました（シグナル `{name2}`） |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | プロバイダー「`{name}`」が予期せず終了しました（状態不明） |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | リクエストがタイムアウトしたため、プロバイダーはターンを開始できませんでした：`{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | プロバイダーはターンを受け付けましたが、`{name}` 秒以内に開始しませんでした。リクエストが停滞している可能性があります。スレッドを停止すると中断されます。 |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP エージェント「`{name}`」が予期せず終了しました |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP エージェント「`{name}`」が予期せず終了しました（コード `{name2}`） |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP エージェント「`{name}`」が予期せず終了しました：`{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP エージェント「`{name}`」が予期せず終了しました（コード `{name2}`）：`{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | モデル「`{name}`」には推論レベル `{name2}` のバリアントがありません。既定のレベルで起動します。 |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 推論レベル「`{name}`」はこの ACP エージェントの起動フラグでサポートされていません。既定のレベルで起動します。 |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`.mcp.json を読み取れません：`{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`.mcp.json を無視しました：`{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` の MCP サーバー「`{name}`」をスキップしました：名前は bb が予約しています |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` の MCP サーバー「`{name}`」をスキップしました：サポートされていない構成です |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` の MCP サーバー「`{name}`」をスキップしました：エージェントが http の MCP サポートを示していません |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` の MCP サーバー「`{name}`」をスキップしました：エージェントが sse の MCP サポートを示していません |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` の MCP サーバー「`{name}`」をスキップしました：環境変数 `{name3}` が設定されていません |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | プロバイダーが `{name}` 分以内にターンを開始しなかったため、bb が停止しました。もう一度試すにはメッセージを送信してください。 |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | サーバーを `{name}` に移行しているため、このターンは停止されました。移行後に新しいターンで続けてください。 |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | モデル `{name}` は利用できません |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 実行は応答なしで終了しました（`{name}`） |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | エージェントのストレージに障害が発生し、再度開けませんでした：`{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | モデルの応答中にホストが停止しました（試行 `{name}`） |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 遅延応答の取得中にホストが停止しました（試行 `{name}`） |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 生成が `{name}` フェーズで 1 回中断されました |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 生成が `{name2}` フェーズで `{name}` 回連続して中断されました |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | モデルの応答が停止理由 `{name}` で終了しました |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code の結果が失敗しました：`{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code API の再試行 `{name}`/`{name2}`（`{name3}` ms 後）：`{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 停止理由：`{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | このスレッドを実行しているマシンで codex mcp login `{name}` を実行し、メッセージを送信してください。 |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` から `{name2}` に切り替えました。 |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 質問を表示できなかったため（`{name2}`）、bb が `{name}` でエージェントに回答しました。 |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 質問を表示できなかったため（`{name}`）、bb がエラーでエージェントに回答しました。 |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 回答の待機をやめたため（`{name2}`）、bb が `{name}` でエージェントに回答しました。 |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 回答の待機をやめたため（`{name}`）、bb がエラーでエージェントに回答しました。 |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 受け取った回答を読み取れなかったため、bb が `{name}` でエージェントに回答しました。 |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 回答が質問に合わなかったため（`{name2}`）、bb が `{name}` でエージェントに回答しました。 |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 回答が質問に合わなかったため（`{name}`）、bb がエラーでエージェントに回答しました。 |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb が会話を圧縮している間にエージェントが質問しました |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | リクエストの形式が正しくありません |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb は入力要求モード「`{name}`」に対応していません |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb はフィールド「`{name}`」を表示できません |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb が表示できる質問は最大 `{name}` 件ですが、このフォームには `{name2}` 件あります |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | フォームを表示できませんでした |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb はエージェントの `{name}` リクエストを読み取れませんでした |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | AskUserQuestion の入力が無効です |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | ExitPlanMode の入力が無効です |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb の質問フォームは Codex のシークレット入力に対応していません |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb は `{name}` リクエストを読み取れませんでした |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 回答が Accept でも Decline でもありませんでした |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 「`{name}`」への回答がそのフィールドに合いません |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | エージェントが「今回のみ許可」の選択肢を提示していません |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | エージェントが「このセッションで許可」の選択肢を提示していません |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | エージェントが「拒否」の選択肢を提示していません |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 確認ダイアログには「はい」か「いいえ」が必要です |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 選択ダイアログにはテキストが必要です |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 入力ダイアログにはテキストが必要です |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | エディターダイアログにはテキストが必要です |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 回答がダイアログの選択肢にありません |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | コマンドの承認リクエストにコマンドが含まれていませんでした |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | コマンドの承認リクエストには選択可能な決定が 1 つ以上必要です |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | コマンドの承認リクエストにプロバイダー共通の決定が含まれていませんでした |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 承認リクエストに、要求された権限と両立する決定が含まれていませんでした |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 選択リクエストには空でない選択肢リストが必要です |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: 拡張機能 UI のタイトルは空にできません |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | フォームの承諾には要求された値が必要です |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | URL の承諾にフォームの値は含まれません |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 未対応の入力要求は拒否かキャンセルしかできません |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 応答に要求していないフィールドが含まれています |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | セッションの承認には付与された権限が必要です |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 権限付与の承認には付与された権限が必要です |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 質問「`{name}`」への回答がありません |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 質問「`{name2}`」で不明な選択肢「`{name}`」が選ばれました |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 質問「`{name}`」への回答が空です |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 1つのメッセージでモデルに表示できる画像は最大`{name}`枚です。 |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` は画像を認識できません。画像が添付されたことはモデルに伝えました。 |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | サイズは `{name}` です。画像の上限は `{name2}` です。 |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | サイズは `{name}` です。画像の上限は `{name2}` です。モデルにはファイルとして伝えました。 |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb が読み取れませんでした：`{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 環境のディレクトリを `{name}` に更新しました |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`。このフォルダーが存在するまで、エージェントは使用できません。 |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`。これらのフォルダーが存在するまで、エージェントは使用できません。 |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` の後 `{name}`秒間、プロバイダーの動きがありません |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用するフォルダー：`{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用するブランチ：`{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 使用するブランチ：`{name}`（`{name2}`） |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`（`{name2}`）の準備済みワークツリーを使用しています |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 最後に取得した `{name}`（`{name2}`）の準備済みワークツリーを使用しています。最新でない可能性があります |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 準備済みワークツリーを `{name}` から `{name2}` に移動しました。セットアップを再実行します |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` の準備済みワークツリーを `{name2}` から `{name3}` に移動しました。セットアップを再実行します |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` をスキップしました：このプロジェクトのフォルダーではなくなりました |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` を取得しています |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` を取得しました |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 最後に取得した `{name}`（`{name2}`）を使用しています。最新でない可能性があります |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | .worktreeinclude から `{name}` 件のファイルをコピーしました |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ワークツリー：`{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ブランチ `{name}` を作成しました |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal イメージ `{name}` をビルドしています（初回起動）… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal イメージ `{name}` を準備しています… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal イメージ `{name}` を使用しています… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ブランチ `{name}` の作成を待っています |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ブランチ `{name}` を作成する準備ができました |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ブランチ `{name}` を作成しています |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ブランチ `{name}` への切り替えを待っています |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ブランチ `{name}` に切り替える準備ができました |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ブランチ `{name}` に切り替えています |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ブランチ `{name}` に切り替えました |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | すでにブランチ `{name}` にいます |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — 分割で開いています |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — 分割で開いています；{label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — 分割で開いているスレッドがあります |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`：アカウントの使用量ウィンドウのいずれかが 80% 以上使用されています。 |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`：アカウントの使用量ウィンドウのいずれかが 95% 以上使用されています。 |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}` で読み取り中 |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}` で読み取りました |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | プラグイン「`{name}`」をインストールしますか？ |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | プラグイン「`{name}`」をインストールしますか？ |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | 「`{name}`」をインストール |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | `{name}` をインストール |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | 現在のバージョン：`{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | `{name}` に失敗しました。 |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | `{name}` に更新 |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | 現在は `{name}` を使用しています。 |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` の設定が必要です |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` のセットアップが必要です。 |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | `{name}` でセットアップ… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | マシン「`{name}`」は一時停止中です |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | `{name}` より遅れ |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | `{name}` とコンフリクト |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | 次回の実行：`{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | `{name}` を確認しています… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | `{name}` からインポートしています… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | `{name}` からインポート |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | `{name}` にデータを送信しています |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | `{name}` 上のサーバーを起動しています… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | `{name}` に再接続しています… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | `{name}` のサーバーを開いています… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | プロジェクト「`{name}`」ですでに使われています。 |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | `{name}` コードブロック |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | `{name}` プラグイン。`{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` がクラッシュしました |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` が動作しなくなりました。 |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` をインストールできませんでした |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` を更新できませんでした |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` のインストールログ |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` の更新ログ |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | 添付ファイル「`{name}`」を外す |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | プルリクエスト #`{name}`、{label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | プルリクエスト `{name}`：{label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | ワークツリー `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | `{name}` とコンフリクト |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | `{name}` より遅れ |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 「`{name}`」の親フォルダー |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | フォルダー「`{name}`」の名前を変更 |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | フォルダー「`{name}`」を削除 |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | ラベル「`{name}`」を編集 |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | ラベル「`{name}`」を削除 |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | プリセット「`{name}`」を編集 |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | プリセット「`{name}`」を削除 |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | スレッド「`{name}`」の関連付けを解除 |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | スレッド「`{name}`」に通知 |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 「`{name}`」を表示 |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 「`{name}`」のアップロードを再試行 |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 添付ファイル「`{name}`」を外す |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` KB |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` MB |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | タスク `{name}` を開く：`{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | `{name}` を「タスク」で開く |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | プロバイダー「`{name}`」の操作 |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | `{name}` を上書き |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | `{name}` の値 |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | 変数 `{name}` の値 |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | `{name}` でセットアップ |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | `{name}` を追加 |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | `{name}` をコピー |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | 設定（`{name}`） |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | すべて表示：`{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}` のスクリーンショット |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}` を `{name2}` に更新 |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | 更新に失敗：`{name}` |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | 次回の実行：`{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}`（`{name2}`）が動作しなくなりました。 |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | `{name}` への更新に失敗しました |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | `{name}` を設定してください |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | `{name}` を設定してください。 |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | 確認済み：`{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | `{name}` の差分を展開 |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | `{name}` の差分を折りたたむ |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 変更済み · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 追加済み · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 削除済み · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 名前を変更済み · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | コピー済み · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | コンフリクト · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 不明 · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | プラグイン「`{name}`」が実行されていません |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | プラグイン「`{name}`」は互換性がありません |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | プラグイン「`{name}`」が実行されていません：`{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | プラグイン「`{name}`」は互換性がありません：`{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | プロジェクト「`{name}`」 |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | 検索：`{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | スレッド「`{name}`」を開く — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | 「`{name}`」をクリア |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | このスレッドの `{name}` |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` をエージェントに有効化 |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` に追加のアクセス権が必要です |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` を追加しますか？ |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` を変更しますか？ |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | このプロジェクト（`{name}`） |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | プロジェクト `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` ヘッダーとして送信されます。 |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` ヘッダーとして送信されます。 |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` のキー |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 別の `{name}` アカウントにサインイン |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}` にもう一度サインイン |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}` の API キーを追加 |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}` に API キーを使う |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | アカウント「`{name}`」の操作 |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 新しい `{name}` アカウント |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}` の API キー |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 「`{name}`」の名前 |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | `{name}` を使用 |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | `{name}` を描画しています |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | `{name}` を実行します |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | 「`{name}`」を選択 |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | 「`{name}`」の操作 |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`、共有中のポート`{name2}`件 |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | .`{name}` ファイル |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name2}` で `{name}` の更新を再試行 |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}` を `{name2}` に更新 |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}` で今すぐ再試行 |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}` の CLI を再確認 |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}` の失敗した更新を再試行 |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}` の `{name2}` へのアップデートを再試行 |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/ja/patterns.json`, the entries with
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
| `{n}`h | `{n}`時間 |
| `{n}`d | `{n}`日 |
| `{n}`m | `{n}`分 |
| `{n}`h `{n2}`m | `{n}`時間`{n2}`分 |
| `{n}`d `{n2}`h | `{n}`日`{n2}`時間 |
| now | まもなく |
| `{n}`h · `{name}` | `{n}`時間 · `{name}` |
| `{n}`d · `{name}` | `{n}`日 · `{name}` |
| `{n}`d usage | `{n}`日間の使用量 |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`：`{label2}`。`{label3}` |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/ja/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| open | next to the icon "ArrowUpRight" | 開く | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | オープン | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | 下書き | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | マージ済み | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | クローズ | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | オープン | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | クローズ | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| approved | as the word of bb's markup "github-review-decision" | 承認済み | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | 承認しました | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | コメントしました | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | レビュー却下済み | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | 状態 — open、closed、merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | 担当者、または @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | 作成者 | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | ラベルあり | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | リポジトリ内 | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | 未設定 — assignee、label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | オープン | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | クローズ | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| error | as the word of bb's markup "timeline-row-status" | エラー | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | 中断 | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | 親スレッド | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| elapsed | as the word of bb's markup "workflow-run-time" | 経過 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | （合計） | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | 送信元： | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Image | in the plugin "environment-modal-sandbox" | イメージ | the Modal sandbox plugin's container image: the heading of its menu in the composer's picker and the image picker's button in its settings (#407); bb's general "Image" is a picture (an image's fallback alt in a message) |
| Open | in the plugin "bb--github-pr-status" | オープン | GitHub PR Status: a pull request's state, the only "Open" the plugin writes (\`Y.open.label\`): the state pill of a thread's info row (\`Ds\`), the icon's title and tooltip line alone (\`xo\`, \`Gs\`), and the first piece of its joined labels (#404); the general "Open" is the action |
| open | in the plugin "bb--github-pr-status" | オープン | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | 下書き | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | マージ済み | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | クローズ | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| Get a new code | next to "getbb.app rejected the new pairing." | *kept in English on purpose* | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164), and the tail after the link would keep bb's space before it, so the line stays English whole: the lead has an empty value, the link stays English here only (the other lines with this link translate it) |
| Trending agent skills from | next to ". Install one and every agent you use in bb can run it." | 注目のエージェントスキル（提供元 | the skills page's intro (#469): the lead before the link "skills.sh", worded so that the link and the tail close the sentence (Typography rule 2: no space next to a full-width mark) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | ）。インストールすると、bb で使うどのエージェントでも実行できます。 | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| Check microphone access | next to "to see available devices." | *kept in English on purpose* | Settings → Voice input, no microphone listed (#469): the button "Check microphone access" and "to see available devices." A row cannot translate the button's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the button stays English next to it only |
| Install | next to ", then join the bb beta to install the app on your iPhone." | *kept in English on purpose* | Settings → Mobile, iOS (#469): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." A row cannot translate the link's text (#164), and the tail would stand right after the Latin name without the space of Typography rule 2, so the line stays English whole: the tail has an empty value, "Install" stays English next to this tail only |
| This version of the bb app can't sign in to bb on its own. | next to "and it signs in for you, or enter a code below." | *kept in English on purpose* | the pairing screen of an outdated bb app (#469): bb's reason, the link "Get the latest app" and "and it signs in for you, or enter a code below." A row cannot translate the link's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the reason and the link stay English next to it only (the reason and the link elsewhere keep their translation) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | *kept in English on purpose* | the pairing screen of an outdated bb app (#469): bb's reason, the link "Get the latest app" and "and it signs in for you, or enter a code below." A row cannot translate the link's text (#164), and bb's space before the tail would stand inside the sentence, so the line stays English whole: the tail has an empty value, the reason and the link stay English next to it only (the reason and the link elsewhere keep their translation) |
| global settings | next to "Managed in" | グローバル設定 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| . | next to "Managed in" | 。 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| global settings | next to "Inherited from" | グローバル設定 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| . | next to "Inherited from" | 。 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| Sign in | next to "your browser" | *kept in English on purpose* | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Enter this code | next to "your browser" | *kept in English on purpose* | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | 次でも使用： | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | 。どのコマンドが実行されるかはコンテキストで決まります。 | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | このショートカットは次で使用中： | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | 。次のコマンドに置き換えますか： | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| ? | next to "Shortcut already used by" | ？ | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value); the question mark is full-width here (Typography rule 1) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | まだ利用可能なルートがありません。次の場所で設定してください： | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | 設定 → マシン | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| . | next to "No route is ready yet. Set one up in" | 。 | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | ここではサインアウトしましたが、getbb.app はこのサーバーの取り消しを確認できませんでした（ | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ）。次の場所から削除してください： | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | ダッシュボード | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| . | next to "). Remove it from" | 。 | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value); the full stop after the link is full-width here (Typography rule 1) |
| . | next to "Default shortcut left unbound: also used by" | 。 | Settings → Keyboard shortcuts, a default shortcut that another command has: "Default shortcut left unbound: also used by" + " " + the commands' titles + "." (bb 0.52, SettingsView, #480); the full stop after the titles is full-width here (Typography rule 1) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/ja/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | 実行の承認を │ 待っています： │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | 使用の承認を │ 待っています： │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | 使用の権限を │ 待っています： │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | 使用の権限を │ 送信中： │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | 編集の承認を待っています： │ ファイル | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | ファイル一覧を取得しました： │ `{name}` | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | ファイル一覧を取得中： │ `{name}` | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | このスレッドの │ `{n}`件の子スレッド │ も削除されます。 | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | これらのスレッドの │ `{n}`件の子スレッド │ も削除されます。 | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | このスレッドの │ `{n}`件の子スレッド │ もアーカイブされます。アーカイブ済みのスレッドは引き続き利用でき、アーカイブを解除できます。 | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | これらのスレッドの │ `{n}`件の子スレッド │ もアーカイブされます。アーカイブ済みのスレッドは引き続き利用でき、アーカイブを解除できます。 | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | 承認を待っています： │ `{n}`件のコマンド | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | 承認を待っています： │ `{n}`件のファイル変更 | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | 承認を待っています： │ `{n}`個のツール | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | 検索しました： │ `{name2}` 内の「`{name}`」 | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | 検索しました： │ 「`{name}`」 | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | 検索しました： │ `{name}` 内 | timeline: a finished search; {name} is the folder or file |
| Searched │ files | ファイルを │ 検索しました | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | 検索中： │ `{name2}` 内の「`{name}`」 | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | 検索中： │ 「`{name}`」 | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | 検索中： │ `{name}` 内 | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | ファイルを │ 検索中 | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | 探索： │ `{n}`個のファイル | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | 探索： │ `{n}`回の検索 | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | 探索： │ `{n}`件の一覧 | timeline: header of a finished group of file listings |
| Explored │ {list} | 探索： │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | 探索中： │ `{n}`個のファイル | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | 探索中： │ `{n}`回の検索 | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | 探索中： │ `{n}`件の一覧 | timeline: header of a running group of file listings |
| Exploring │ {list} | 探索中： │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | プラン更新： │ `{n}`回 | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | プランを │ 更新中 | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | 調査： │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | 調査中： │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Ran │ `{n}` command<br>Ran │ `{n}` commands | 実行： │ `{n}`件のコマンド | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Ran │ `{n}` subagent<br>Ran │ `{n}` subagents | 実行： │ `{n}`件のサブエージェント | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Ran │ `{n}` tool<br>Ran │ `{n}` tools | 実行： │ `{n}`個のツール | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Ran │ `{n}` plugin step<br>Ran │ `{n}` plugin steps | 実行： │ `{n}`件のプラグインステップ | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Created │ `{n}` file<br>Created │ `{n}` files | 作成： │ `{n}`個のファイル | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Deleted │ `{n}` file<br>Deleted │ `{n}` files | 削除： │ `{n}`個のファイル | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Edited │ `{n}` file<br>Edited │ `{n}` files | 編集： │ `{n}`個のファイル | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Renamed │ `{n}` file<br>Renamed │ `{n}` files | 名前変更： │ `{n}`個のファイル | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Viewed │ `{n}` image<br>Viewed │ `{n}` images | 表示： │ `{n}`枚の画像 | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Generated │ `{n}` image<br>Generated │ `{n}` images | 生成： │ `{n}`枚の画像 | timeline: header of a finished group (bb splits the summary at its first space); more concepts of the summary may follow the count (#263). The verb as a bare noun before ：, as the one-node template, so the header reads as the closed step's summary (#396) |
| Waiting │ for approval on {list} | 承認を待っています： │ {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | 拒否しました： │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Searched files │ for `{name}` in `{name2}` | 検索しました： │ `{name2}` 内の「`{name}`」 | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | 検索しました： │ 「`{name}`」 | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | 検索中： │ `{name2}` 内の「`{name}`」 | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | 検索中： │ 「`{name}`」 | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | ファイルを見つけました： │ `{name2}` 内のパターン「`{name}`」 | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | ファイルを見つけました： │ パターン「`{name}`」 | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | ファイルを検索中： │ `{name2}` 内のパターン「`{name}`」 | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | ファイルを検索中： │ パターン「`{name}`」 | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | 新しい │ ブランチ | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ at `{name}` │ . | この bb は bb アカウントにサインインしたままです。リモートアクセスをオンにすると、再び │ `{name}` でアクセスできます │ 。 | Settings → bb connect, remote access off: bb's sentence, the address of this bb, and the period are three text nodes |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ . | この bb は bb アカウントにサインインしたままです。リモートアクセスをオンにすると、再びアクセスできます │ 。 | Settings → bb connect, remote access off, before this bb has an address: the sentence and the period |
| `{n}` thread │ selected<br>`{n}` threads │ selected | `{n}`件のスレッドを選択中 │ ∅ | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | 未保存の変更を破棄して │ \[…\] │ を開きますか？ | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | `{n}`件の修正が必要 │ ∅ | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | `{n}` │ 件のスレッド | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | これにより、データベース、設定、プラグインのデータが完全に削除されます。これらは │ \[…\] │ が │ \[…\] │ へのサーバー移行時に残したものです。 │ \[…\] │ 上のサーバーには影響しません。 | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ / │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | 送信先： │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | 配信済み： │ \[…\] │ の結果 | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | 編集の承認を │ 待っています： │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ を親スレッドに割り当て │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; the verb names the parent thread already, so the last piece stays empty |
| \[…\] │ released from │ parent | \[…\] │ を親スレッドから解除 │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; the verb names the parent thread already, so the last piece stays empty |
| \[…\] │ transferred to │ parent | \[…\] │ を親スレッドに移動 │ ∅ | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is; the verb names the parent thread already, so the last piece stays empty |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | 最初の │ \[…\] │ 行を表示しています（全 │ \[…\] │ 行中）。 | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | 差分が大きすぎて表示できません（ │ \[…\] │ 行の変更）。 | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | 最初の │ \[…\] │ 件の変更されたファイルを表示しています。残りの変更は省略されています。 | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | 最初の │ \[…\] │ 件の項目を表示しています。このプロジェクトにはさらに項目があります。 | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | `{n}`+個のファイル │ · 表示部分 | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | がこの Issue を作成 · │ `{n}`分前に更新 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | がこの Issue を作成 · │ `{n}`時間前に更新 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | がこの Issue を作成 · │ `{n}`日前に更新 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | がこのプルリクエストを作成 · │ `{n}`分前に更新 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | がこのプルリクエストを作成 · │ `{n}`時間前に更新 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | がこのプルリクエストを作成 · │ `{n}`日前に更新 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ 成功 | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | `{n}` │ / │ `{n2}` │ 成功 │ · `{n3}` 失敗 | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | アクティビティ · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | 変更されたファイル · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · │ `{n}`個のファイル │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | · │ `{n}`個のファイル │ ∅ │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · │ `{n}` │ %以上でほかのアカウントを優先 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · `{n}`時間`{n2}`分後にリセット │ · │ `{n3}` │ %以上でほかのアカウントを優先 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · `{n}`分後にリセット │ · │ `{n2}` │ %以上でほかのアカウントを優先 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · リセット：`{name}` │ · │ `{n}` │ %以上でほかのアカウントを優先 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | 最終使用 │ たった今 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | 最終使用 │ `{n}`分前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | 最終使用 │ `{n}`時間前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | 最終使用 │ `{n}`日前 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | 同梱元： │ プラグイン「`{name}`」。 | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | 同梱元： │ プラグイン「`{name}`」。`{name2}` が読み取ります。 | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| Sign out of │ \[…\] | サインアウト： │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | 再サインインしました： │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Connected │ \[…\] | 接続しました： │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | 変更を読み取れませんでした： │ \[…\] │ : │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | リモートアクセスには bb アカウントを使います。サインインすると、この bb に次のようなプライベート URL が割り当てられます： │ \[…\] │ \[…\] │ 。コードとデータはこのマシンに残ります。 | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | スマートフォンのアクセスは │ \[…\] │ のダッシュボードから取り消せます。 | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ `{n}` │ in flight · used by │ \[…\] | ハブ │ 受付中 │ · │ `{n}`件処理中 │ · 使用マシン： │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ `{n}` │ in flight · used by │ \[…\] | ハブ │ 受付停止中 │ · │ `{n}`件処理中 │ · 使用マシン： │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ `{n}` │ in flight · used by │ no machines | ハブ │ 受付中 │ · │ `{n}`件処理中 │ · │ 使用マシンなし | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ `{n}` │ in flight · used by │ no machines | ハブ │ 受付停止中 │ · │ `{n}`件処理中 │ · │ 使用マシンなし | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | ∅ │ \[…\] │ にサインイン | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | 送信予定： │ 今日 `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | 送信予定： │ 明日 `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | 送信予定： │ `{name}` `{name2}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | 常に │ \[…\] │ の表示に使う | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | エージェント `{n}` │ \[…\] │ `{n2}` │ ∅ | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | エージェント `{n}`/`{n2}` · │ \[…\] │ 経過 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | エージェント `{n}`/`{n2}` · 合計 │ \[…\] │ ∅ | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | エージェント `{n}`/`{n2}` · │ 未開始 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | 見つかったワークツリー：`{n}`件 │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | 選択中のインスタンス：`{n}`件 │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | ∅ │ `{n}`日後 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | ∅ │ `{n}`週間後 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | ∅ │ `{n}`年後 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | 削除待ちの作業コピー：`{n}`件 │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | ほかに関連するスレッド： │ `{n}`件 | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | フォルダーを │ `{name}` 内に作成します │ 。 | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | フォルダーを │ 保管庫のルートに作成します │ 。 | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | `{n}`件の │ PR | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | `{n}`件の │ PR │ · 失敗 │ `{n2}`件 │ ∅ | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | すべて取り消す（ │ \[…\] │ ） | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | 接続開始 │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | 利用不可 — │ 不明な理由 | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | 利用不可 — │ 共有 URL はまだ確定していません。 | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | 利用不可 — │ ホスト `{name}` は削除されました。この共有を整理するには \`bb connect unexpose `{n}` --host `{name2}`\` を実行してください。 | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | 利用不可 — │ ホスト「`{name}`」（`{name2}`）のポート `{n}` を共有できません：このホストには bb connect のマシン認証情報がありません。設定 \> マシン の Connect から登録してください。 | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | 利用不可 — │ ホスト「`{name}`」（`{name2}`）のポート `{n}` を共有できません：このホストは現在接続されていません。ホストをオンラインにしてから、もう一度お試しください。 | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | 利用不可 — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | `{n}`個のプラグイン │ · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | `{n}`個のプラグイン │ · │ 更新日時：`{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | この │ \[…\] │ リンクを開きますか？ | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | このデバイスのこの BB サイトでは常に │ \[…\] │ リンクを許可 | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ が操作中 | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | ブラウザー自動操作が操作中 │ ∅ | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | スレッド、設定、プラグインのデータの移行先： │ \[…\] │ 。完了するとすべてのマシンとアプリが切り替わり、現在のサーバーマシンは通常のマシンとして動作し続けます。 | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | 移行後、マシンとアプリはこのアドレスを使って次のマシン上のサーバーに接続します： │ \[…\] │ 。 | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ 。bb はこのフォルダーの名前を変えて隣にバックアップフォルダーとして残し、統合はしません。 | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | サーバーマシンで次を実行： │ \[…\] │ 、またはサインイン済みのデバイスで「設定 → デバイス」を開いてから、コードを入力してください。 | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | 次のコマンドでほかのマシンに転送： │ \[…\] │ 。プライマリマシンはローカルの Git 認証を使います。 | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ （bb から） | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | CLI からも： │ \[…\] │ と │ \[…\] │ 。 | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | HTTPS のマニフェスト URL、 │ \[…\] │ 、または │ \[…\] │ を指定します。パスは bb サーバーのマシン上のものです。 | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | 掲載者： │ \[…\] │ （BB が審査しないサードパーティのマーケットプレイス） | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | 掲載者： │ \[…\] │ 。BB はこのマーケットプレイスのプラグインを審査しません。 | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | bb は次を有効化できませんでした： │ \[…\] │ 。 │ \[…\] │ とそのデータを復元しました。 | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | ∅ │ \[…\] │ を次のバージョンに更新しますか： │ \[…\] │ ？ | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | バージョン │ \[…\] │ を使い続け、互換性のあるプラグインのバージョンが出たら再確認してください。 | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | 次のファイルを、プラグインが提供するビューアーで開きます： │ \[…\] │ と、次の名前のファイル： │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | ∅ │ \[…\] │ → │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | \[…\] │ / │ `{n}`トークン │ ∅ | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`kトークン │ ∅ | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`mトークン │ ∅ | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`bトークン │ ∅ | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | プラグインフォームがクラッシュしました。 │ 続行するには「キャンセル」を押してください。 │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | プラグインフォームがクラッシュしました。 │ 続行するには「ターンを停止」を押してください。 │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | プラグインフォームは利用できません。 │ 続行するには「キャンセル」を押してください。 │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | プラグインフォームは利用できません。 │ 続行するには「ターンを停止」を押してください。 │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | 次のマシンのファイルを参照して、既存の作業コピーを指定します： │ \[…\] │ 。 | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | クローン先： │ \[…\] │ … しばらくかかることがあります。 | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | ∅ │ \[…\] │ を次のマシンでセットアップ： │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | 最終オンライン： │ たった今 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | 最終オンライン： │ `{n}`分前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | 最終オンライン： │ `{n}`時間前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | 最終オンライン： │ 昨日 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | 最終オンライン： │ `{n}`日前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | 最終オンライン： │ `{n}`週間前 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | 最終オンライン： │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | タイムアウト `{n}` │ 秒 | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | 非表示の引数：`{n}`個 │ ∅ │ ∅ │ ∅ | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | 非表示の引数：`{n}`個 │ ∅ │ ∅ │ ∅ | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | 上の │ Web 通知を有効にすると、更新を受け取れます。 │ ∅ | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | ∅ │ 上のデスクトップ通知を有効にすると、更新を受け取れます。 │ ∅ | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | ディスク容量： │ \[…\] │ 空き / │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Active │ agents working now | アクティブ │ 作業中のエージェント | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | エージェントのスレッド │ 作業中：`{n}`件 │ ∅ | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | タスク │ \[…\] │ が見つかりません。 | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | タスク │ \[…\] │ は作成されましたが、添付ファイル │ `{n}`件のアップロードに失敗しました。 │ ∅ │ ∅ | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | タスク │ \[…\] │ は作成されましたが、添付ファイル │ `{n}`件のアップロードに失敗しました。 │ ∅ │ ∅ │ ∅ | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | ∅ │ \[…\] │ にターミナルでサインインしてください。 | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | ∅ │ \[…\] │ に下のターミナルでサインインしてください。 | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | 次のサイトでサインインし、表示されたコードを貼り付けてください： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | 次のサイトでサインインしてください： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | このコードを次のサイトで入力してください： │ ∅ │ \[…\] │ 。 | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | 次の名前のファイルを、プラグインが提供するビューアーで開きます： │ ∅ │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | 管理 │ ラベル、プリセット、フォルダー | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | このプロジェクトの MCP │ ∅ | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | ブランチ元： │ デフォルト | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | 再利用： │ デフォルト | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | `{name}` はこの bb と互換性がありません。 │ \[…\] │ がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。 | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | bb `{name}` が必要です。実行中の bb は `{name2}` です。 │ \[…\] │ がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。 | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | bb プラグイン SDK `{name}` が必要です。実行中の SDK は `{name2}` です。 │ \[…\] │ がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。 | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 無効な engines.bb の範囲 "`{name}`" が宣言されています。 │ \[…\] │ がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。 | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 無効な engines.bbPluginSdk の範囲 "`{name}`" が宣言されています。 │ \[…\] │ がインストールされたままです。引き続き使用し、互換性のあるプラグインのバージョンが出たら再確認してください。 | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

## Window titles

The title of bb's window or browser tab (`dict/ja/titles.json`). An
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
| Providers · Settings | `/settings/providers` | プロバイダー · 設定 | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | AI サービス · 設定 | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | 外観 · 設定 | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | キーボード · 設定 | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | ブラウザー · 設定 | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | ファイル · 設定 | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | プロジェクト · 設定 | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | マシン · 設定 | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | モバイル · 設定 | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | デバイス · 設定 | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | 環境変数 · 設定 | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | アップデート · 設定 | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | インストール済みプラグイン · 設定 | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | プラグインマーケットプレイス · 設定 | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | 試験運用機能 · 設定 | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | ヘルプとコミュニティ · 設定 | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | アーカイブ済みスレッド · 設定 | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · 設定 | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · 設定 | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · 設定 | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · 設定 | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | 参照 · プラグイン | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | インストール済み · プラグイン | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | プラグインを作成 · プラグイン | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | {label} · プラグイン | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | {label} · プラグイン | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · プラグイン | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | 参照 · スキル | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | 参照 · スキル | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | マイスキル · スキル | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · スキル | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · スキル | a skill of the catalog: its name |
| Browse · Skills | `/plugins/bb--skills/library` | 参照 · スキル | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | 参照 · スキル | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | マイスキル · スキル | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | `{name}` · スキル | bb 0.52: a skill of the library: its name |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | `{name}` · スキル | bb 0.52: a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | インストール済み · オートメーション | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | 参照 · オートメーション | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · オートメーション | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · オートメーション | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | ストレージと保持 | the panel of the experimental Storage \& retention plugin |
