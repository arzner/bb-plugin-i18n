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
- **Where in bb**: the parts of bb 0.51.0 that contain the string, from
  the string snapshot `dict/source/bb-app.jsonl`: a part of the app
  (`SettingsView`, `thread-detail`, `index` for the main bundle) or
  `plugin <name>` for a built-in plugin; in parentheses the kind of text
  (`label`, `title`, `placeholder`, `text`, …). Empty when the string
  is not in the snapshot: it was seen in a running bb, or comes from an
  earlier bb release.
- **File**: the dictionary file under `dict/ja/` the translation comes
  from. `core.json` overrides the files in `src/`.

## Counts

| Strings | Count |
|---|---|
| translated | 3882 |
| kept in English on purpose | 48 |
| same as English | 0 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 45 |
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

Labels that bb builds with a number or a name (`dict/ja/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin). Lines of the English column are spellings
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
| Expand `{n}` threads | `{n}`件のスレッドを展開 |
| Collapse `{n}` threads | `{n}`件のスレッドを折りたたむ |
| Archive `{n}` threads? | `{n}`件のスレッドをアーカイブしますか？ |
| Delete `{n}` threads? | `{n}`件のスレッドを削除しますか？ |
| Delete `{n}` thread<br>Delete `{n}` threads | `{n}`件のスレッドを削除 |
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
| Settings | `/settings/*` | 設定 | every settings page, also a plugin's, a project's and a machine's settings |
| Browse · Plugins | `/plugins !shelf` | 参照 · プラグイン | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | インストール済み · プラグイン | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | プラグインを作成 · プラグイン | ?view=create; a ?shelf= collection puts its own name first |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · プラグイン | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | 参照 · スキル | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | 参照 · スキル | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | マイスキル · スキル | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · スキル | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · スキル | a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | インストール済み · オートメーション | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | 参照 · オートメーション | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · オートメーション | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · オートメーション | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | ストレージと保持 | the panel of the experimental Storage \& retention plugin |
