<!-- GENERATED FILE, do not edit by hand. Source: dict/ja/, build: npm run dict -->

# ja review sheet: page 3 of 6

[Index](README.md) · [← Page 2](strings-02.md) · [Page 4 →](strings-04.md)

| English | Translation | Where in bb | File |
|---|---|---|---|
| Give BB Full Disk Access in System Settings → Privacy \& Security, then try again. | 「システム設定 → プライバシーとセキュリティ」で BB にフルディスクアクセスを許可してから、もう一度お試しください。 | plugin-frontend (needsFullDiskAccess) | `src/bb-0.51-03.json` |
| Give Claude Code its Artifact tools to read, publish, and edit claude.ai artifacts. Claude may publish private pages to claude.ai without asking. Needs a claude.ai login on the host. Applies on the next turn. | claude.ai のアーティファクトを読み取り・公開・編集する Artifact ツールを Claude Code に与えます。Claude は確認せずにプライベートなページを claude.ai に公開することがあります。ホストで claude.ai へのログインが必要です。次のターンから適用されます。 | plugin provider-claude-code (description) | `src/bb-0.51-10.json` |
| Give every thread without a project its own personal folder on the machine | プロジェクトのないスレッドごとに、マシン上の個人フォルダーを用意します | marketplace, plugin environment-personal-workspace (description, manifest.description) | `src/bb-0.52-01.json` |
| Give every thread without a project its own personal workspace on the machine | プロジェクトのないスレッドに、マシン上の専用の個人ワークスペースを用意します |  | `src/bb-0.51-08.json` |
| Give the server's full address, for example https://mcp.example.com/mcp. | サーバーの完全なアドレスを指定してください（例：https://mcp.example.com/mcp）。 | plugin mcp-gateway (hint) | `src/bb-0.52-02.json` |
| Gives bb a private HTTPS address on your tailnet. | tailnet 上のプライベートな HTTPS アドレスを bb に割り当てます。 | plugin tailscale (body) | `src/bb-0.51-08.json` |
| Global | グローバル | ProjectsSettingsSection (text) | `src/bb-0.51-03.json` |
| global settings | *kept in English on purpose* | ProjectsSettingsSection (text) | `src/bb-0.52-link-tails.json` |
| global settings | グローバル設定<br>*only next to "Managed in"* | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) | `context.json` |
| global settings | グローバル設定<br>*only next to "Inherited from"* | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) | `context.json` |
| Global variables are available to BB-managed processes on every connected machine. Project variables override them for work in that project. | グローバル変数は、接続されているすべてのマシンで BB が管理するプロセスから使えます。そのプロジェクトでの作業では、プロジェクト変数が優先されます。 |  | `src/bb-0.51-03.json` |
| Global variables are available to bb-managed processes on every connected machine. Project variables override them for work in that project. | グローバル変数は、接続されているすべてのマシンで bb が管理するプロセスから使えます。そのプロジェクトでの作業では、プロジェクト変数が優先されます。 | ProjectsSettingsSection (text) | `src/bb-0.52-01.json` |
| Go back | 戻る | BrowserTabDeck, app-command-metadata, index (label, text) | `src/bb-0.51-03.json` |
| Go back in this window's history. | このウィンドウの履歴で前に戻ります。 | app-command-metadata (text) | `src/bb-0.51-03.json` |
| Go forward | 進む | BrowserTabDeck, app-command-metadata, index (label, text) | `src/bb-0.51-03.json` |
| Go forward in this window's history. | このウィンドウの履歴で次に進みます。 | app-command-metadata (text) | `src/bb-0.51-03.json` |
| Go to parent folder | 親フォルダーに移動 | RemotePathBrowser (aria-label) | `src/bb-0.51-03.json` |
| Go to path | パスに移動 | RemotePathBrowser (aria-label) | `src/bb-0.51-03.json` |
| Goal | 目標 | plugin composer, plugin provider-codex (active, label) | `src/bb-0.51-08.json` |
| Goal blocked | 目標がブロックされています | plugin provider-codex (blocked) | `src/bb-0.51-08.json` |
| Goal controls | 「目標」のコントロール |  | `src/bb-0.52-04.json` |
| Goal paused | 目標は一時停止中です | plugin provider-codex (paused) | `src/bb-0.51-08.json` |
| Goal usage limited | 目標が使用量の上限に達しました | plugin provider-codex (usageLimited) | `src/bb-0.51-08.json` |
| Good to know | 知っておくこと | MachineRenameDialog (heading) | `src/bb-0.51-03.json` |
| Google AI Ultra plan | Google AI Ultra プラン | plugin bb-harness (name) | `src/bb-0.52-harness.json` |
| Google Play access is under review. For now, return here for updates. | Google Play での公開は審査中です。当面は、アップデートをここから入手してください。 | SettingsView (text) | `src/bb-0.51-03.json` |
| Grant access… | アクセスを許可… | SettingsView (actionLabel) | `src/bb-0.51-03.json` |
| Gray | グレー | plugin tasks (label) | `src/bb-0.51-08.json` |
| Green | 緑 | SettingsView, plugin tasks (green, label) | `src/bb-0.51-03.json` |
| grok usage printed an unexpected answer. | grok usage が予期しない結果を出力しました。 | plugin provider-acp (message) | `src/bb-0.51-10.json` |
| Group tab here | ここにタブをグループ化 | ThreadSecondaryPanel (label) | `src/bb-0.51-03.json` |
| Groups | グループ | plugin thread-list (aria-label, text) | `src/bb-0.51-08.json` |
| Guided | ガイド付き |  | `src/bb-0.51-11.json` |
| Haiku 7 day | Haiku 7日間 | plugin account-pool (haiku) | `src/bb-0.52-03.json` |
| Hand off to a new thread | 新しいスレッドに引き継ぐ | thread-detail (description) | `src/bb-0.51-03.json` |
| Hand off to new thread | 新しいスレッドに引き継ぐ | ModelReasoningMenu (label) | `src/bb-0.51-03.json` |
| Handoff to new thread | 新しいスレッドに引き継ぐ | thread-and-compose, thread-detail (text) | `src/bb-0.51-03.json` |
| has label | ラベルあり<br>*only as the word of bb's markup "github-suggestion-hint"* | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) | `context.json` |
| Have a pairing code? | ペアリングコードをお持ちですか？ | plugin bb-account, plugin connect (text) | `src/bb-0.51-08.json` |
| Header | ヘッダー | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Headers | ヘッダー | plugin mcp-gateway (cardRow.label) | `src/bb-0.52-04.json` |
| Headers supplied by a command cannot be imported. | コマンドが提供するヘッダーはインポートできません。 | plugin mcp-gateway (reason) | `src/bb-0.52-02.json` |
| Heading | 見出し | plugin tasks (label) | `src/bb-0.51-08.json` |
| Headless browser | ヘッドレスブラウザー | plugin browser-automation (text) | `src/bb-0.51-08.json` |
| Held | 保留中 |  | `core.json` |
| Help | ヘルプ | SettingsView (title) | `src/bb-0.52-01.json` |
| Help \& community | ヘルプとコミュニティ | index (label) | `src/bb-0.52-01.json` |
| Hibernate after idle (minutes) | アイドル後に休止するまでの時間（分） | plugin environment-modal-sandbox (label) | `src/bb-0.51-10.json` |
| Hidden machines | 非表示のマシン |  | `src/bb-0.52-templates.json` |
| Hidden projects | 非表示のプロジェクト |  | `src/bb-0.52-templates.json` |
| Hidden sections | 非表示のセクション |  | `src/bb-0.52-templates.json` |
| Hide | 非表示 | ProjectsSettingsSection, SettingsView, plugin mcp-gateway +2 (text, label) | `src/bb-0.51-03.json` |
| Hide Claude Code's native subagent tools so agents use bb for delegation. Changes restart Claude before the next turn, preserving the conversation. | Claude Code 独自のサブエージェントのツールを隠し、エージェントが bb を使って委任するようにします。変更すると、次のターンの前に会話を保ったまま Claude を再起動します。 | plugin provider-claude-code (description) | `src/bb-0.51-10.json` |
| Hide Claude Code's native Workflow tool for bb threads. | bb のスレッドで Claude Code 独自の Workflow ツールを隠します。 | plugin provider-claude-code (description) | `src/bb-0.51-10.json` |
| Hide details | 詳細を隠す | OnboardingFirstRun, thread-detail (text) | `src/bb-0.51-03.json` |
| Hide files | ファイルを隠す | plugin monaco-editor (aria-label, label, title) | `src/bb-0.51-08.json` |
| Hide footer | フッターを隠す | index (text) | `src/bb-0.51-03.json` |
| Hide from | 非表示にする場所： | plugin navigation (text) | `src/bb-0.51-08.json` |
| Hide from footer | フッターから隠す | index (text) | `src/bb-0.51-03.json` |
| Hide from list | 一覧から隠す | plugin thread-list (label) | `src/bb-0.51-08.json` |
| Hide from sidebar | サイドバーから隠す | plugin thread-list (text) | `src/bb-0.51-08.json` |
| Hide machines | マシンを隠す | SettingsView (text) | `src/bb-0.51-03.json` |
| Hide notifications | 通知を隠す | NotificationCenterPanel (label) | `src/bb-0.51-03.json` |
| Hide right panel | 右パネルを非表示 | PluginPanelRightPanelHost, ThreadSecondaryPanel, root-compose +2 (text) | `src/bb-0.51-03.json` |
| Hide source | ソースを隠す | plugin inline-vis (text) | `src/bb-0.51-08.json` |
| Hide terminal | ターミナルを隠す | OnboardingFirstRun (text) | `src/bb-0.51-03.json` |
| Hide the custom models from config.json in every model picker, so a screen share does not show them. | config.json のカスタムモデルをすべてのモデル選択から隠し、画面共有で表示されないようにします。 | SettingsView (description) | `src/bb-0.51-03.json` |
| Hide value | 値を隠す | plugin mcp-gateway (aria-label) | `src/bb-0.52-01.json` |
| Hide whitespace | 空白を非表示 | plugin git (text) | `src/bb-0.52-03.json` |
| Hides the microphone. | マイクを非表示にします。 | SettingsView (offDescription) | `src/bb-0.51-03.json` |
| High | 高 | plugin bb-harness, plugin plugin-api-docs, plugin provider-claude-code +4 (text, high, label) | `src/bb-0.51-03.json` |
| High risk | 高リスク | plugin provider-codex (text) | `src/bb-0.51-08.json` |
| Highest permission mode any thread on the selected machine may run with. Threads that ask for more resolve down to it, and a provider that supports nothing this low can't run here. | 選択したマシン上のスレッドが使える最も高い権限モードです。これより高い権限を求めるスレッドはこのモードに引き下げられ、これほど低いモードに対応していないプロバイダーはここでは実行できません。 | MachineSettingsView (text) | `src/bb-0.51-03.json` |
| Home | ホーム | ThreadTerminalView, index, plugin-frontend +17 (text, label) | `core.json` |
| Homepage section | ホームページのセクション | thread-detail (label) | `src/bb-0.51-03.json` |
| Host | ホスト | plugin docs, thread-detail (text) | `src/bb-0.51-03.json` |
| Host disconnected | ホストが切断されました |  | `src/bb-0.52-04.json` |
| Host file preview target is incomplete | ホストのファイルプレビューの対象が不完全です | ThreadSecondaryPanelTabContent (text) | `src/bb-0.51-03.json` |
| Host holding --script-file or a new/path environment; required when the calling thread has no environment | --script-file または新規/パスの環境があるホスト。呼び出し元のスレッドに環境がない場合は必須です | plugin automations (description) | `src/bb-0.52-02.json` |
| Host holding the local directory; required for file operations from a thread without an environment | ローカルディレクトリがあるホスト。環境のないスレッドからファイル操作を行う場合は必須です | plugin docs (description) | `src/bb-0.52-02.json` |
| Host is offline | ホストがオフラインです | root-compose (text) | `src/bb-0.51-03.json` |
| Host is offline. | ホストがオフラインです。 | index, plugin git (body, text) | `src/bb-0.51-03.json` |
| Host is paused. | ホストは一時停止中です。 | index, plugin git (body, text) | `src/bb-0.51-03.json` |
| Host limits | ホストごとの上限 | plugin concurrency-limit (title) | `src/bb-0.51-08.json` |
| Host offline | ホストがオフライン | index (title) | `src/bb-0.51-03.json` |
| Host paused | ホストが一時停止中 | index (title) | `src/bb-0.51-03.json` |
| Host removed | ホストが削除されました | index (title) | `src/bb-0.51-03.json` |
| Host unavailable | ホストを利用できません | plugin docs (text) | `src/bb-0.51-08.json` |
| Host was removed. | ホストは削除されました。 | index, plugin git (body, text) | `src/bb-0.51-03.json` |
| Hosts | ホスト | plugin keep-awake (title) | `src/bb-0.51-08.json` |
| How devices reach this server | デバイスがこのサーバーに到達する方法 | AddMachineDialog (title) | `src/bb-0.51-03.json` |
| How long a question card stays open waiting for your answer. | 質問カードが回答を待って開いたままになる時間。 | plugin ask-user-question (description) | `src/bb-0.51-10.json` |
| How long the token lasts, from 1s to 24h. Defaults to 1h | トークンの有効期間（1s〜24h）。デフォルトは 1h | plugin mcp-gateway (description) | `src/bb-0.52-02.json` |
| How machines connect | マシンの接続方法 | SettingsView (title) | `src/bb-0.51-03.json` |
| How marketplaces work | マーケットプレイスの仕組み | SettingsView (title) | `src/bb-0.52-01.json` |
| How much of any usage limit an account can use before new conversations prefer other accounts. Past it, the account keeps serving its conversations until the provider refuses it. | 新しい会話がほかのアカウントを優先し始めるまでに、アカウントが各使用量の上限をどこまで使えるかを指定します。これを超えても、プロバイダーに拒否されるまでは、そのアカウントは担当中の会話を処理し続けます。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| How the agent calls tools | エージェントのツール呼び出し方法 | plugin bb-harness (label) | `src/bb-0.52-02.json` |
| How the list groups threads: by project, chronologically with custom sections, or by machine. | 一覧でスレッドをまとめる方法：プロジェクト別、カスタムセクション付きの時系列、マシン別。 | plugin thread-list (text) | `src/bb-0.51-08.json` |
| How variables apply | 変数の適用方法 | ProjectsSettingsSection (title) | `src/bb-0.52-01.json` |
| HTML view mode | HTML の表示モード | FilePreview (text) | `src/bb-0.51-03.json` |
| HTTP(S) URL for the upstream keys, a number above 0 and at most 1 for switchThreshold (the quota fraction from which other accounts are preferred), stay, first, spread, or expiring-first for accountSelection, proxy or isolate for parentMode | 上流キーの HTTP(S) URL、switchThreshold には0より大きく1以下の数（他のアカウントを優先し始めるクォータの割合）、accountSelection には stay、first、spread、expiring-first のいずれか、parentMode には proxy または isolate | plugin account-pool (description) | `src/bb-0.52-02.json` |
| I have the app | アプリを持っています | plugin connect (text) | `src/bb-0.52-03.json` |
| I've quit it | 終了しました | SettingsView (text) | `src/bb-0.51-03.json` |
| I've turned it on | オンにしました | SettingsView (text) | `src/bb-0.51-03.json` |
| Icons on the left edge | 左端のアイコン | plugin navigation (description) | `src/bb-0.51-08.json` |
| Idle | 待機中 | plugin tasks (label) | `src/bb-0.51-08.json` |
| If it asks, you sign in next. | 求められた場合は、次にサインインします。 | plugin mcp-gateway (cardRow.detail) | `src/bb-0.52-mcp-cards.json` |
| Ignored invalid realtime message | 無効なリアルタイムメッセージを無視しました | index (text) | `src/bb-0.51-03.json` |
| Image | 画像 | plugin environment-modal-sandbox, thread-detail (aria-label, text) | `src/bb-0.51-03.json` |
| Image | イメージ<br>*only in the plugin "environment-modal-sandbox"* | the Modal sandbox plugin's container image: the heading of its menu in the composer's picker and the image picker's button in its settings (#407); bb's general "Image" is a picture (an image's fallback alt in a message) | `context.json` |
| Image attachment | 添付画像 | ThreadOutline (text) | `src/bb-0.51-03.json` |
| Image generation failed | 画像を生成できませんでした | thread-detail (text) | `src/bb-0.51-03.json` |
| Image preview | 画像プレビュー | ImageTabLightboxContext (text) | `src/bb-0.51-03.json` |
| Image preview unavailable. | 画像プレビューを利用できません。 | thread-detail (text) | `src/bb-0.51-03.json` |
| Images | イメージ | plugin environment-modal-sandbox (text) | `src/bb-0.51-08.json` |
| Import | インポート | ProjectsSettingsSection, SettingsView, plugin mcp-gateway (text) | `src/bb-0.51-03.json` |
| Import failed. | インポートに失敗しました。 | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Import from .env | .env からインポート | ProjectsSettingsSection (text) | `src/bb-0.51-03.json` |
| Import up to 50 at a time. | 一度に50件までインポートできます。 | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Importance | 重要度 | plugin memory (text) | `src/bb-0.51-08.json` |
| Imported | インポート済み | plugin skills (label) | `src/bb-0.51-03.json` |
| Importing from this browser isn't possible on this platform. | このプラットフォームでは、このブラウザーからインポートできません。 | plugin-frontend (unsupportedPlatform) | `src/bb-0.51-03.json` |
| Importing… | インポート中… | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Import… | インポート… | SettingsView (actionLabel) | `src/bb-0.51-03.json` |
| in | *kept in English on purpose* | OnboardingFirstRun, thread-detail (text) | `src/bb-0.52-split-lines.json` |
| In 1 hour | 1時間後 | QueuedMessagesList, plugin scheduled-send (label) | `src/bb-0.51-03.json` |
| In 10 minutes | 10分後 | QueuedMessagesList, plugin scheduled-send (label) | `src/bb-0.51-03.json` |
| In 2 hours | 2時間後 | QueuedMessagesList, plugin scheduled-send (label) | `src/bb-0.51-03.json` |
| In 30 minutes | 30分後 | QueuedMessagesList, plugin scheduled-send (label) | `src/bb-0.51-03.json` |
| In 5 minutes | 5分後 | QueuedMessagesList, plugin scheduled-send (label) | `src/bb-0.51-03.json` |
| In another project | 別のプロジェクト | plugin thread-list (text) | `src/bb-0.51-08.json` |
| In context | コンテキスト内 | thread-detail (text) | `src/bb-0.51-03.json` |
| In Progress | 進行中 | plugin tasks (in\_progress) | `src/bb-0.51-08.json` |
| In progress | 進行中 | ServerMoveOverlayController, ToolsView, update-state (label) | `src/bb-0.51-03.json` |
| in repository | リポジトリ内<br>*only as the word of bb's markup "github-suggestion-hint"* | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) | `context.json` |
| In Review | レビュー中 | plugin tasks (in\_review) | `src/bb-0.51-08.json` |
| Inbox | 受信トレイ | ToolsView (text) | `src/bb-0.51-03.json` |
| Incident debug | インシデントのデバッグ | plugin skills (label) | `src/bb-0.51-03.json` |
| Include a project directory | プロジェクトのディレクトリを含める | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Include hosts added in the future. Only macOS and Windows hosts are supported. | 今後追加されるホストも含めます。macOS と Windows のホストのみに対応しています。 | plugin keep-awake (description) | `src/bb-0.51-08.json` |
| Included | 同梱 | plugin skills (label) | `src/bb-0.51-03.json` |
| Included in plugin | プラグインに同梱 | plugin skills (text) | `src/bb-0.51-03.json` |
| Included plugins cannot be uninstalled. | 同梱のプラグインはアンインストールできません。 | ToolsView (text) | `src/bb-0.51-03.json` |
| Included with | 同梱元： | plugin skills (prefix) | `src/bb-0.51-03.json` |
| Included with BB | BB に同梱 | ToolsView (text) | `src/bb-0.51-03.json` |
| Included with BB; disable this plugin instead. | BB に同梱されています。代わりにこのプラグインを無効にしてください。 | ToolsView (text) | `src/bb-0.51-03.json` |
| Incompatible | 互換性なし | ToolsView (label) | `src/bb-0.51-03.json` |
| Indigo | 藍 | plugin tasks (label) | `src/bb-0.51-08.json` |
| Info | 情報 | index, plugin theme-preview, thread-detail (text, title) | `src/bb-0.51-03.json` |
| Inherited from | 継承元： | ProjectsSettingsSection (text) | `src/bb-0.51-03.json` |
| Inline code | インラインコード | plugin tasks (label) | `src/bb-0.51-08.json` |
| Inline visualization page | インライン可視化のページ | plugin inline-vis (title) | `src/bb-0.51-08.json` |
| Inline visualizations | インライン可視化 | marketplace, plugin inline-vis, plugin plugin-api-docs (displayName, firstParty, manifest.name) | `src/bb-0.51-08.json` |
| Inline visualizations of HTML files carry the images, stylesheets, scripts and media they reference, so those load when you use bb through bb connect. A page with many or large files takes longer to appear. | HTML ファイルのインライン可視化は、参照する画像、スタイルシート、スクリプト、メディアを一緒に運ぶため、bb connect 経由で bb を使うときも読み込まれます。ファイルが多いか大きいページは表示に時間がかかります。 | SettingsView (description) | `src/bb-0.52-01.json` |
| inline-vis code blocks | inline-vis コードブロック |  | `src/bb-0.51-11.json` |
| Input device | 入力デバイス | MicrophonePreferences (text) | `src/bb-0.51-03.json` |
| Insert | 挿入 | plugin composer, plugin docs, plugin prompt-library +1 (text) | `src/bb-0.51-08.json` |
| Inspect and change the sidebar thread list's layout preferences | サイドバーのスレッド一覧のレイアウト設定を確認・変更 | plugin thread-list (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Inspect and manage an environment's GitHub pull request | 環境の GitHub プルリクエストを確認・管理 | plugin github-pr-status (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Inspect and manage automations (scheduled agent/script runs) | オートメーション（スケジュールされたエージェントやスクリプトの実行）を確認・管理 | plugin automations (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Inspect and manage BB through the CLI. | CLI で BB を確認・管理します。 | plugin bb-guide (description) | `src/bb-0.51-10.json` |
| Inspect machine storage and automatically archive, move to cold storage, or delete old threads. | マシンのストレージを確認し、古いスレッドを自動でアーカイブ・コールドストレージ移動・削除します。 | marketplace, plugin storage-retention (description, manifest.description) | `src/bb-0.51-08.json` |
| Inspect or control the computers bb runs on. | bb が動作しているコンピューターを確認・操作します。 | index, marketplace (description) | `src/bb-0.51-03.json` |
| Inspect storage and manage thread retention (JSON output) | ストレージを確認し、スレッドの保持を管理（JSON 出力） | plugin storage-retention (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Install | インストール | OnboardingFirstRun, SettingsView, ToolsView +7 (text, label) | `src/bb-0.51-03.json` |
| Install | *kept in English next to ", then join the bb beta to install the app on your iPhone."* | Settings → Mobile, iOS (#469): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." A row cannot translate the link's text (#164), and the tail would stand right after the Latin name without the space of Typography rule 2, so the line stays English whole: the tail has an empty value, "Install" stays English next to this tail only | `context.json` |
| Install a compatible version. | 互換性のあるバージョンをインストールしてください。 | ToolsView (text) | `src/bb-0.51-03.json` |
| Install bb CLI skills | bb CLI スキルをインストール | SettingsView (text) | `src/bb-0.51-03.json` |
| Install date unavailable | インストール日は不明です | ToolsView (text) | `src/bb-0.51-03.json` |
| Install from | インストール元： | ToolsView (label) | `src/bb-0.51-03.json` |
| Install from npm, a Git repository, or a local path. | npm、Git リポジトリ、またはローカルパスからインストールします。 | ToolsView (text) | `src/bb-0.51-03.json` |
| Install from source | ソースからインストール | ToolsView (label) | `src/bb-0.51-03.json` |
| Install link copied | インストールリンクをコピーしました | plugin connect (successMessage) | `src/bb-0.52-03.json` |
| Install Tailscale | Tailscale をインストール | plugin tailscale (title) | `src/bb-0.51-08.json` |
| Install Tailscale on the machine running this bb server, then sign in. | この bb サーバーを実行しているマシンに Tailscale をインストールしてから、サインインしてください。 | plugin tailscale (body) | `src/bb-0.51-08.json` |
| Install Tailscale on this server's machine to reach bb over your tailnet | tailnet 経由で bb に接続するには、このサーバーのマシンに Tailscale をインストールしてください | plugin tailscale (message) | `src/bb-0.51-10.json` |
| Install the bb app on your phone: | スマートフォンに bb アプリをインストール： | plugin connect (text) | `src/bb-0.52-03.json` |
| Install the bb CLI for use outside bb. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. Threads in bb already have it. | bb の外で使うために bb CLI をインストールします。どのターミナルからでも bb を操作でき、Claude Code や Codex など bb 外のエージェントも同様です。bb 内のスレッドには最初から入っています。 | SettingsView (text) | `src/bb-0.51-03.json` |
| Install them into \~/.agents/skills and \~/.claude/skills so agents outside bb can use the bb CLI. | \~/.agents/skills と \~/.claude/skills にインストールし、bb 外のエージェントも bb CLI を使えるようにします。 | SettingsView (text) | `src/bb-0.51-03.json` |
| Install this plugin, bundled with BB. | BB に同梱されているこのプラグインをインストールします。 | ToolsView (text) | `src/bb-0.51-03.json` |
| Installed | インストール済み | MachineSettingsView, SettingsView, ToolsView +2 (installed, label, labelBadge +2) | `src/bb-0.51-03.json` |
| Installed by | インストール元 | ToolsView (label) | `src/bb-0.52-01.json` |
| Installed plugins | インストール済みプラグイン | index (label) | `src/bb-0.51-03.json` |
| Installed version unknown | インストール済みのバージョンは不明です | root-compose (text) | `src/bb-0.51-03.json` |
| Installed version unknown; newer release available | インストール済みのバージョンは不明です（新しいリリースがあります） |  | `src/bb-0.51-03.json` |
| Installed version unknown; requires a newer version | インストール済みのバージョンは不明です（より新しいバージョンが必要です） |  | `src/bb-0.51-03.json` |
| Installed: | インストール済み： |  | `src/bb-0.51-03.json` |
| Installing | インストール中 | plugin skills (text) | `src/bb-0.51-03.json` |
| Installing plugin… | プラグインをインストールしています… | PluginInstallJobsHost (text) | `src/bb-0.51-03.json` |
| Installing… | インストールしています… | OnboardingFirstRun, SettingsView, ToolsView +1 (busyLabel, text, running) | `src/bb-0.51-03.json` |
| Installs | インストール数 | ToolsView (most-installed) | `src/bb-0.51-03.json` |
| Installs itself when you're idle | 操作がないときに自動でインストールされます | SidebarUpdatesBadge (text) | `src/bb-0.51-03.json` |
| Installs when bb restarts | bb の再起動時にインストールされます | SidebarUpdatesBadge (text) | `src/bb-0.51-03.json` |
| Instructions | 指示 | plugin tasks (text, label) | `src/bb-0.51-08.json` |
| IntelliJ IDEA | *kept in English on purpose* | thread-detail (intellij-idea) | `src/bb-0.51-03.json` |
| Inter, sans-serif | *kept in English on purpose* | thread-detail (fontFamily) | `src/bb-0.51-03.json` |
| Interface | インターフェース | SettingsView (title) | `src/bb-0.51-03.json` |
| Interrupt (Control C) | 中断（Ctrl+C） | ThreadTerminalView (label) | `src/bb-0.51-03.json` |
| interrupted | 中断<br>*only as the word of bb's markup "timeline-row-status"* | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written | `context.json` |
| Interrupted fetch: | 取得が中断されました： | thread-detail (text) | `src/bb-0.51-03.json` |
| Interrupted image generation | 画像の生成が中断されました | thread-detail (text) | `src/bb-0.51-03.json` |
| Interrupted subagent: | サブエージェントが中断されました： | thread-detail (text) | `src/bb-0.51-03.json` |
| Interrupted tool: | 中断されたツール： | thread-detail (text) | `src/bb-0.52-01.json` |
| Interrupted web search: | Web 検索が中断されました： | thread-detail (text) | `src/bb-0.51-03.json` |
| Interrupted while creating | 作成中に中断されました |  | `core.json` |
| Interrupted while deleting | 削除中に中断されました |  | `core.json` |
| Interrupted while editing | 編集中に中断されました |  | `core.json` |
| Interrupted while renaming | 名前の変更中に中断されました |  | `core.json` |
| Interrupted workflow: | ワークフローが中断されました： | thread-detail (text) | `src/bb-0.51-03.json` |
| Invalid custom theme name | カスタムテーマ名が無効です | index (text) | `src/bb-0.51-03.json` |
| Invalid diff target | 差分の比較対象が無効です | index (text) | `src/bb-0.51-03.json` |
| Invalid Docs link. Expected a vault and a Markdown or HTML path. | 無効な「ドキュメント」のリンクです。保管庫と、Markdown または HTML のパスが必要です。 | plugin docs (text) | `src/bb-0.51-08.json` |
| Invalid git branch name | Git のブランチ名が無効です | index, plugin git, thread-detail (message) | `src/bb-0.51-03.json` |
| Invalid parent directory. | 親ディレクトリが無効です。 | RemotePathBrowser (text) | `src/bb-0.51-03.json` |
| Invalid root directory. | ルートディレクトリが無効です。 | plugin-frontend (text) | `src/bb-0.51-03.json` |
| Invalid source. Check the marketplace listing. | ソースが無効です。マーケットプレイスの掲載情報を確認してください。 | ToolsView (text) | `src/bb-0.51-03.json` |
| Invalid task link. Expected a task key like TSK-4. | 無効なタスクのリンクです。TSK-4 のようなタスクキーが必要です。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| Invalid voice recording | 無効な音声録音です | thread-and-compose (text) | `src/bb-0.52-01.json` |
| Issue created | Issue を作成しました | plugin github (text) | `src/bb-0.51-08.json` |
| issued just now | たった今発行 |  | `core.json` |
| Issues | Issue | plugin github (text) | `src/bb-0.51-08.json` |
| It did not come back to bb | bb に戻ってこなかった場合 | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| It has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | 未コミットの変更があり、削除すると失われます。ブランチは残ります。この操作は元に戻せません。 |  | `src/bb-0.52-templates.json` |
| It is locked, which usually means a tool or agent still relies on it. | ロックされています。通常は、ツールやエージェントがまだ使用していることを意味します。 | plugin storage-retention (locked) | `src/bb-0.51-08.json` |
| It is no longer a worktree of this repository | このリポジトリのワークツリーではなくなっています | plugin storage-retention (notWorktree) | `src/bb-0.51-08.json` |
| It may have been removed by an edit or hidden by a context clear. | 編集で削除されたか、コンテキストクリアで非表示になった可能性があります。 | thread-detail (description) | `src/bb-0.51-03.json` |
| It may include breaking changes, so bb won’t install it until you review it. | 互換性のない変更が含まれている可能性があるため、確認するまで bb はインストールしません。 | ToolsView (text) | `src/bb-0.51-03.json` |
| It says: | 理由： | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| It was opened in bb on a different computer. | 別のコンピューターの bb で開かれたタブです。 | BrowserTabDeck (body) | `src/bb-0.51-03.json` |
| It's saved in its composer so you can retry. | 入力欄に保存されているので、再試行できます。 | thread-and-compose (description) | `src/bb-0.51-03.json` |
| Italic | 斜体 | plugin tasks (label) | `src/bb-0.51-08.json` |
| Its catalog and cached icons are deleted. Plugins installed from it keep running as direct installs and keep checking for updates from their recorded source. | カタログとキャッシュされたアイコンは削除されます。そこからインストールされたプラグインは直接インストールとして実行され続け、記録されたソースからの更新をチェックし続けます。 | SettingsView (description) | `src/bb-0.51-03.json` |
| Its commits that aren’t on any branch or tag become unreachable, and git deletes them in a later cleanup. | どのブランチやタグにも含まれないコミットは到達不能になり、後のクリーンアップで Git が削除します。 | plugin storage-retention (unsavedCommits) | `src/bb-0.51-08.json` |
| Its dev server is running. BB will stop it, then delete its database, logs, and thread files. The source checkout is kept. This can’t be undone. | 開発サーバーが実行中です。BB はサーバーを停止してから、データベース、ログ、スレッドのファイルを削除します。ソースの作業コピーは残ります。この操作は元に戻せません。 | plugin storage-retention (detail) | `src/bb-0.51-08.json` |
| Its priority, enabled state, and pinned conversations are unchanged. | 優先度、有効化の状態、固定された会話は変わりません。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| its sign-in, its switches | サインイン情報とスイッチ |  | `src/bb-0.52-mcp-cards.json` |
| its switches | スイッチ |  | `src/bb-0.52-mcp-cards.json` |
| Its uncommitted and untracked changes are deleted. | コミットされていない変更と追跡されていない変更は削除されます。 | plugin storage-retention (uncommittedChanges) | `src/bb-0.51-08.json` |
| Join Discord | Discord に参加 | SettingsView (openLabel) | `src/bb-0.51-03.json` |
| Join iOS TestFlight | iOS TestFlight に参加 | SettingsView (text) | `src/bb-0.51-03.json` |
| Join the server for support, feedback, and announcements. | サーバーに参加して、サポート、フィードバック、お知らせを受け取りましょう。 | SettingsView (description) | `src/bb-0.51-03.json` |
| July 14, 2026 | 2026年7月14日 | SettingsView (date) | `src/bb-0.51-03.json` |
| July 17, 2026 | 2026年7月17日 | SettingsView (date) | `src/bb-0.51-03.json` |
| July 21, 2026 | 2026年7月21日 | SettingsView (date) | `src/bb-0.51-03.json` |
| July 28, 2026 | 2026年7月28日 | SettingsView (date) | `src/bb-0.51-03.json` |
| July 9, 2026 | 2026年7月9日 | SettingsView (date) | `src/bb-0.51-03.json` |
| just now | たった今 |  | `src/bb-0.52-04.json` |
| Kanban board | カンバンボード | thread-detail (title) | `src/bb-0.51-03.json` |
| Keep | そのままにする | plugin bb-harness (text) | `src/bb-0.52-03.json` |
| Keep at least one filter selected | フィルターを少なくとも1つ選択したままにしてください | ThreadSearchPaletteMode, plugin thread-list (title) | `src/bb-0.51-03.json` |
| Keep Awake | スリープ防止 | marketplace, plugin keep-awake, plugin plugin-api-docs (aria-label, displayName, firstParty +1) | `src/bb-0.51-08.json` |
| Keep Awake keeps every selected macOS or Windows host from idle-sleeping while bb runs. | 「スリープ防止」は、bb の実行中、選択したすべての macOS または Windows のホストがアイドル時にスリープしないようにします。 | plugin keep-awake (description) | `src/bb-0.51-10.json` |
| Keep disk version | ディスク上のバージョンを残す | plugin monaco-editor (text) | `src/bb-0.51-08.json` |
| Keep full history | 履歴をすべて保持 | thread-detail (label) | `src/bb-0.51-03.json` |
| Keep history | 履歴を保持 | thread-detail (text) | `src/bb-0.51-03.json` |
| Keep mine | 自分の版を残す | plugin docs (text) | `src/bb-0.51-08.json` |
| Keep planning | プランの作成を続ける | thread-detail (text) | `src/bb-0.51-03.json` |
| Keep selected Macs awake while bb is running. Closing the lid or choosing Sleep still sleeps the Mac. | bb の実行中は、選択した Mac をスリープさせません。蓋を閉じたり「スリープ」を選んだりした場合は、Mac はスリープします。 | plugin keep-awake (description) | `src/bb-0.51-08.json` |
| Keep this bb reachable at its getbb.app address while it is signed in to your bb account. Turning it off keeps the account signed in. | bb アカウントにサインインしている間、この bb に getbb.app のアドレスで接続できるようにします。オフにしてもアカウントはサインインしたままです。 | plugin connect (description) | `src/bb-0.51-10.json` |
| Keep this message in the queue until you send it manually. | 手動で送信するまで、このメッセージをキューに残します。 | plugin drafts (description) | `src/bb-0.51-08.json` |
| Keep using | 使い続ける | ToolsView (text) | `src/bb-0.51-03.json` |
| Keep using the current account until it nears a limit or fails, then move down the list. Earlier accounts aren't used again when they recover. | 現在のアカウントを上限に近づくか失敗するまで使い続け、その後リストの次のアカウントに移ります。前のアカウントは回復しても再び使われません。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Keep waiting | 待ち続ける | ServerMoveOverlayController (text) | `src/bb-0.51-03.json` |
| Keep warm worktrees ready for new threads | 新しいスレッド用に準備済みワークツリーを用意しておく | plugin environment-git-worktree (cli.register.summary) | `src/bb-0.51-10.json` |
| Keeps selected macOS and Windows hosts awake while bb is running. | bb の実行中は、選択した macOS と Windows のホストをスリープさせません。 | marketplace, plugin keep-awake (description, manifest.description) | `src/bb-0.51-08.json` |
| Kept because a program is still running in this folder | このフォルダーでまだプログラムが実行中のため、残しています | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| Kept because this machine’s BB can’t check for running programs yet; update BB on this machine | このマシンの BB はまだ実行中のプログラムを確認できないため、残しています。このマシンの BB をアップデートしてください | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| Key | キー | plugin mcp-gateway (cardRow.label) | `src/bb-0.52-mcp-cards.json` |
| Key to re-enter | 再入力するキー | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Keyboard | キーボード | index, plugin theme-preview (label) | `src/bb-0.51-03.json` |
| Keyboard shortcuts | キーボードショートカット |  | `src/bb-0.51-03.json` |
| Kimi Code (subscription) | Kimi Code（サブスクリプション） | plugin bb-harness (name) | `src/bb-0.52-extractor.json` |
| Kimi Code device authorization expired. Please restart login. | Kimi Code のデバイス認可が期限切れになりました。ログインをやり直してください。 | plugin bb-harness (message) | `src/bb-0.52-02.json` |
| Kimi Code login was denied. | Kimi Code へのログインが拒否されました。 | plugin bb-harness (message) | `src/bb-0.52-02.json` |
| Kind | 種類 | plugin account-pool, plugin memory (text) | `src/bb-0.51-08.json` |
| Know when work finished, failed, or needs attention. | 作業の完了、失敗、対応が必要なタイミングを知らせます。 | index, marketplace (description) | `src/bb-0.51-03.json` |
| Label | ラベル | QueuedMessagesList, plugin mcp-gateway, plugin provider-claude-code +4 (label, text) | `src/bb-0.51-03.json` |
| Label name | ラベル名 | plugin tasks (description, placeholder) | `src/bb-0.51-08.json` |
| Labeled rows above the thread list | スレッド一覧の上にあるラベル付きの行 | plugin navigation (description) | `src/bb-0.51-08.json` |
| Labels | ラベル | plugin github, plugin tasks (text) | `src/bb-0.51-08.json` |
| Labels, agent presets, and folders. | ラベル、エージェントのプリセット、フォルダー。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| Laptop | ノートPC | index, plugin-ui, plugin automations +1 (environments, fallback, laptop +1) | `src/bb-0.52-02.json` |
| Laptop (detected) | ノートPC（自動検出） |  | `src/bb-0.52-02.json` |
| Large | 大 | plugin environment-modal-sandbox, plugin theme-preview (placeholder, title) | `src/bb-0.51-08.json` |
| Large archived files deleted | アーカイブ済みの大きなファイルを削除しました | plugin storage-retention (largeFileCleanup) | `src/bb-0.51-08.json` |
| Large files in archived threads | アーカイブ済みスレッドの大きなファイル | plugin storage-retention (title) | `src/bb-0.51-08.json` |
| Large-file cleanup started in the background. | 大きなファイルのクリーンアップをバックグラウンドで開始しました。 | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| Last active | 最終アクティブ | OnboardingFirstRun (text) | `src/bb-0.51-03.json` |
| Last moved just now | 最終移動：たった今 |  | `src/bb-0.52-templates.json` |
| Last update failed | 前回のアップデートに失敗しました | SettingsView (reason) | `src/bb-0.51-03.json` |
| Last used | 最終使用 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Last used just now | 最終使用：たった今 |  | `src/bb-0.52-templates.json` |
| Last view of Headless browser | ヘッドレスブラウザーの最後の表示 |  | `src/bb-0.52-templates.json` |
| Later version | 今後のバージョン | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Latest responding agent can’t be notified | 最後に応答したエージェントに通知できません | plugin tasks (text) | `src/bb-0.51-08.json` |
| Latest unknown | 最新版は不明 | update-state (label) | `src/bb-0.51-03.json` |
| Launch video | 動画を再生 | ToolsView (text) | `src/bb-0.51-03.json` |
| Launched subagent | サブエージェントを起動しました | plugin provider-claude-code (completed) | `src/bb-0.51-10.json` |
| Launching subagent | サブエージェントを起動中 | plugin provider-claude-code (pending) | `src/bb-0.51-10.json` |
| Leave --home out for every project, or pass --home project. | すべてのプロジェクトを対象にするには --home を省略するか、--home project を指定してください。 | plugin mcp-gateway (hint) | `src/bb-0.52-02.json` |
| Leave a comment… | コメントを残す… | plugin github (placeholder) | `src/bb-0.51-08.json` |
| Leave a comment… @-mention tasks and threads to link them | コメントを残す… タスクやスレッドを @ でメンションするとリンクできます | plugin tasks (placeholder) | `src/bb-0.51-08.json` |
| Leave blank for no overall limit. Use 0 to pause new work. | 空欄にすると全体上限なしになります。0 にすると新規作業を一時停止します。 | plugin concurrency-limit (description) | `src/bb-0.51-08.json` |
| Leaving worktree | ワークツリーから出ています | plugin provider-claude-code (pending) | `src/bb-0.51-10.json` |
| Left over from a BB environment that was removed | 削除された BB の環境の残り | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| Left worktree | ワークツリーから出ました | plugin provider-claude-code (completed) | `src/bb-0.51-10.json` |
| Leftover worktree cleanup finished | 残ったワークツリーのクリーンアップが完了しました | plugin storage-retention (worktrees) | `src/bb-0.51-08.json` |
| Leftover worktrees | 残ったワークツリー | plugin storage-retention (title) | `src/bb-0.51-08.json` |
| Legacy HTTP+SSE is not supported. | 旧式の HTTP+SSE はサポートされていません。 | plugin mcp-gateway (reason) | `src/bb-0.52-02.json` |
| Let any provider ask the user a multiple-choice question, the way Claude Code's AskUserQuestion does natively. | Claude Code の AskUserQuestion のように、どのプロバイダーからでもユーザーに選択式の質問ができるようにします。 | marketplace, plugin ask-user-question (description, manifest.description) | `src/bb-0.51-08.json` |
| Let BB control the in-app browser and browsers on connected machines, with inline previews for headless sessions. | BB にアプリ内ブラウザーと接続されたマシンのブラウザーを操作させ、ヘッドレスセッションをインラインでプレビューします。 | marketplace, plugin browser-automation (description, manifest.description) | `src/bb-0.51-08.json` |
| Let ChatGPT, Claude and other MCP clients control this bb | ChatGPT、Claude などの MCP クライアントにこの bb を操作させる | plugin mcp (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Light | ライト | SettingsView, plugin theme-preview (label, light, text) | `src/bb-0.51-03.json` |
| Limited by a parent thread | 親スレッドによる制限 | plugin push-notifications (text) | `src/bb-0.51-08.json` |
| Limited by an ancestor thread | 祖先のスレッドによる制限 | plugin push-notifications (text) | `src/bb-0.51-08.json` |
| Limits have reset since the last update. | 前回の更新以降、上限がリセットされました。 | plugin provider-usage (resetSinceUpdate) | `src/bb-0.51-08.json` |
| Link a bb project… | bb のプロジェクトを関連付け… | plugin tasks (text) | `src/bb-0.51-08.json` |
| Link copied | リンクをコピーしました | BrowserTabDeck, ThreadTerminalView, plugin github (successMessage, text) | `src/bb-0.51-03.json` |
| Link target | リンク先 | ThreadTerminalView (aria-label) | `src/bb-0.51-03.json` |
| Linked bb project | 関連付けた bb のプロジェクト | plugin tasks (aria-label, label) | `src/bb-0.51-08.json` |
| Linked threads | 関連するスレッド | plugin storage-retention (title) | `src/bb-0.51-08.json` |
| Links | リンク | SettingsView (title) | `src/bb-0.51-03.json` |
| List | リスト | plugin tasks (text) | `src/bb-0.51-08.json` |
| List a BB plugin on the public marketplace. | BB のプラグインを公開マーケットプレイスに掲載します。 | plugin bb-guide (description) | `src/bb-0.51-10.json` |
| List files | ファイルを一覧表示 | thread-detail (text) | `src/bb-0.51-03.json` |
| List plugins with updates on the Updates page, update them one by one or all at once, and count them in the sidebar updates badge. | アップデートのあるプラグインを「アップデート」ページに一覧表示し、個別またはまとめて更新できるようにして、サイドバーのアップデートバッジの件数に含めます。 | SettingsView (description) | `src/bb-0.51-03.json` |
| List servers in your agents’ settings or copy selected definitions to bb | エージェントの設定にあるサーバーを一覧表示するか、選択した定義を bb にコピー | plugin mcp-gateway (summary) | `src/bb-0.52-02.json` |
| List the connections of this project, each on or off there | このプロジェクトの接続と、それぞれのオン/オフを一覧表示 | plugin mcp-gateway (description) | `src/bb-0.52-02.json` |
| List the connections of this thread, each on or off there | このスレッドの接続と、それぞれのオン/オフを一覧表示 | plugin mcp-gateway (description) | `src/bb-0.52-02.json` |
| List the header names still missing from an imported connection (no scan) | インポートした接続でまだ不足しているヘッダー名を一覧表示（スキャンなし） | plugin mcp-gateway (description) | `src/bb-0.52-02.json` |
| List the MCP servers connected to bb (its MCP connections) that this thread can see: short name, name, address and whether each is on for this thread. | このスレッドから見える、bb に接続された MCP サーバー（bb の MCP 接続）を一覧表示します。短い名前、名前、アドレス、それぞれがこのスレッドでオンかどうかを示します。 | plugin mcp-gateway (registerTool.description) | `src/bb-0.52-extractor.json` |
| List the MCP servers connected to bb, or which are on in one project or thread | bb に接続された MCP サーバー、または特定のプロジェクトやスレッドでオンになっているものを一覧表示 | plugin mcp-gateway (summary) | `src/bb-0.52-02.json` |
| List the threads after this thread ID, the last one of the previous page | このスレッド ID（前のページの最後のもの）より後のスレッドを一覧表示 | plugin storage-retention (description) | `src/bb-0.51-10.json` |
| List the tools agents can call | エージェントが呼び出せるツールを一覧表示 | plugin mcp-gateway (summary) | `src/bb-0.52-02.json` |
| List threads in cold storage, newest first | コールドストレージのスレッドを新しい順に一覧表示 | plugin storage-retention (summary) | `src/bb-0.51-10.json` |
| List threads that show an unread dot above the rest, keeping the selected sort within each group. The open thread keeps its place until another thread is opened. | 未読のドットが付いたスレッドをほかのスレッドより上に表示し、各グループ内では選択した並び順を保ちます。開いているスレッドは、別のスレッドを開くまで位置を保ちます。 | plugin thread-list (text) | `src/bb-0.51-08.json` |
| Listed | 一覧表示しました | ToolsView, thread-detail (label, prefix) | `src/bb-0.51-03.json` |
| Listed agents | エージェントを一覧表示しました | plugin provider-claude-code (completed) | `src/bb-0.51-10.json` |
| Listed by | 掲載者： | ToolsView (text) | `src/bb-0.51-03.json` |
| Listed directory | ディレクトリを一覧表示しました | plugin provider-claude-code (completed) | `src/bb-0.51-10.json` |
| Listed MCP connections | MCP 接続を一覧表示しました | plugin mcp-gateway (completed) | `src/bb-0.52-02.json` |
| Listed tasks | タスクを一覧表示しました | plugin provider-claude-code (completed) | `src/bb-0.51-10.json` |
| Listening | 聞き取り中 | MicrophonePreferences (text) | `src/bb-0.51-03.json` |
| Listing | 一覧表示中 | thread-detail (prefix) | `src/bb-0.51-03.json` |
| Listing agents | エージェントを一覧表示中 | plugin provider-claude-code (pending) | `src/bb-0.51-10.json` |
| Listing directory | ディレクトリを一覧表示中 | plugin provider-claude-code (pending) | `src/bb-0.51-10.json` |
| Listing MCP connections | MCP 接続を一覧表示中 | plugin mcp-gateway (pending) | `src/bb-0.52-02.json` |
| Listing tasks | タスクを一覧表示中 | plugin provider-claude-code (pending) | `src/bb-0.51-10.json` |
| Lists the agents in the Agent Client Protocol registry and adds them to bb as providers. Added agents run through npx or uvx on the machine that hosts the thread. | Agent Client Protocol のレジストリにあるエージェントを一覧表示し、bb にプロバイダーとして追加します。追加したエージェントは、スレッドをホストするマシン上で npx または uvx を通じて実行されます。 | plugin provider-acp (description) | `src/bb-0.51-10.json` |
| Live | ライブ | plugin browser-automation (live) | `src/bb-0.51-08.json` |
| Live authentication setup failed. | ライブ認証のセットアップに失敗しました。 | plugin bb-harness (message) | `src/bb-0.52-02.json` |
| Live dashboard | ライブダッシュボード | thread-detail (title) | `src/bb-0.51-03.json` |
| Live microphone preview | マイクのライブプレビュー | MicrophonePreferences (aria-label) | `src/bb-0.51-03.json` |
| Live preview | ライブプレビュー | MicrophonePreferences (text) | `src/bb-0.51-03.json` |
| Live runtime work failed because the provider stopped sending progress | プロバイダーが進捗の送信を停止したため、実行中の作業に失敗しました |  | `src/bb-0.52-notices.json` |
| Live view of Headless browser | ヘッドレスブラウザーのライブビュー |  | `src/bb-0.52-templates.json` |
| Load diff | 差分を読み込む | TimelineFileDiffBlock, plugin git (text) | `src/bb-0.51-03.json` |
| Load earlier activity | 以前のアクティビティを読み込む | thread-detail (text) | `src/bb-0.51-03.json` |
| Load failed | 読み込みに失敗しました |  | `src/bb-0.52-04.json` |
| Load full file | ファイル全体を読み込む | BbSourceCode (text) | `src/bb-0.51-03.json` |
| Load microphones | マイクを読み込む | SettingsView (text) | `src/bb-0.51-03.json` |
| Load more | さらに読み込む | SettingsView, plugin automations (text) | `src/bb-0.51-03.json` |
| Load more archived threads | アーカイブ済みのスレッドをさらに読み込む | plugin thread-list (aria-label) | `src/bb-0.51-08.json` |
| Load more threads | スレッドをさらに読み込む | plugin thread-list, root-compose (aria-label, text) | `src/bb-0.52-01.json` |
| Load older messages | 以前のメッセージを読み込む | thread-detail (text) | `src/bb-0.51-03.json` |
| Load the Custom thread list in pages on desktop and mobile when using default sorting and grouping. Pinned threads are always shown. | 既定の並べ替えとグループ化を使っている場合、デスクトップとモバイルでカスタムのスレッド一覧をページ単位で読み込みます。ピン留めしたスレッドは常に表示されます。 | SettingsView (description) | `src/bb-0.52-01.json` |
| Loaded skill | スキルを読み込みました | plugin provider-claude-code (completed) | `src/bb-0.51-10.json` |
| Loaded when needed. Excluded from current usage. | 必要なときに読み込まれます。現在の使用量には含まれません。 | thread-detail (text) | `src/bb-0.51-03.json` |
| Loading | 読み込み中 | SettingsView, SidebarUpdatesBadge, index +3 (aria-label, text, title) | `src/bb-0.51-03.json` |
| Loading archived threads… | アーカイブ済みのスレッドを読み込み中… | SettingsView, plugin thread-list (text) | `src/bb-0.51-03.json` |
| Loading author | 作成者を読み込み中 | ToolsView (message) | `src/bb-0.51-03.json` |
| Loading automation | オートメーションを読み込み中 | plugin automations (message) | `src/bb-0.52-03.json` |
| Loading automations | オートメーションを読み込み中 | plugin automations (message) | `src/bb-0.52-03.json` |
| Loading branches... | ブランチを読み込み中… | PluginBranchPicker, plugin environment-git-worktree, plugin environment-project-checkout +1 (text) | `src/bb-0.51-03.json` |
| Loading branches… | ブランチを読み込み中… | PluginBranchPicker, plugin git (label) | `src/bb-0.51-03.json` |
| Loading browser preview | ブラウザーのプレビューを読み込み中 | plugin browser-automation (aria-label) | `src/bb-0.51-08.json` |
| Loading changes | 変更を読み込み中 | plugin git (aria-label) | `src/bb-0.52-03.json` |
| Loading commands | コマンドを読み込み中 | CommandPaletteDialog (aria-label) | `src/bb-0.51-03.json` |
| Loading composer | 入力欄を読み込み中 | index (aria-label) | `src/bb-0.51-03.json` |
| Loading connection settings… | 接続設定を読み込み中… | AddMachineDialog (text) | `src/bb-0.51-03.json` |
| Loading context… | コンテキストを読み込み中… | TimelineFileDiffBlock, plugin git (text) | `src/bb-0.51-03.json` |
| Loading conversation | 会話を読み込み中 | plugin-frontend (aria-label) | `src/bb-0.51-03.json` |
| Loading diff | 差分を読み込み中 | plugin git (aria-label) | `src/bb-0.52-03.json` |
| Loading document | ドキュメントを読み込み中 | plugin docs (aria-label) | `src/bb-0.51-08.json` |
| Loading earlier activity... | 以前のアクティビティを読み込み中… | thread-detail (text) | `src/bb-0.51-03.json` |
| Loading embedded HTML | 埋め込み HTML を読み込み中 | thread-detail (aria-label) | `src/bb-0.51-03.json` |
| Loading environments | 環境を読み込み中 | root-compose (text, label) | `src/bb-0.51-03.json` |
| Loading file preview | ファイルプレビューを読み込み中 | workspace-route (aria-label) | `src/bb-0.51-03.json` |
| Loading files… | ファイルを読み込み中… | plugin monaco-editor (text) | `src/bb-0.51-08.json` |
| Loading folders… | フォルダーを読み込み中… | root-compose (message) | `src/bb-0.51-03.json` |
| Loading footer customization | フッターのカスタマイズを読み込み中 | index (aria-label) | `src/bb-0.51-03.json` |
| Loading hosts… | ホストを読み込み中… | plugin keep-awake (text) | `src/bb-0.51-08.json` |
| Loading image | 画像を読み込み中 | plugin-sdk-thread-members (aria-label) | `src/bb-0.51-03.json` |
| Loading image… | 画像を読み込み中… | plugin-sdk-thread-members (text) | `src/bb-0.51-03.json` |
| Loading latest messages… | 最新のメッセージを読み込み中… | thread-detail (text) | `src/bb-0.51-03.json` |
| Loading launch options… | 起動オプションを読み込み中… | plugin environment-modal-sandbox (text) | `src/bb-0.51-08.json` |
| Loading limits… | 上限を読み込み中… | plugin concurrency-limit (text) | `src/bb-0.51-08.json` |
| Loading memories… | メモリを読み込み中… | plugin memory (text) | `src/bb-0.51-08.json` |
| Loading microphones | マイクを読み込み中 | SettingsView, plugin-frontend (label, text) | `src/bb-0.51-03.json` |
| Loading microphones. | マイクを読み込み中です。 | SettingsView (text) | `src/bb-0.51-03.json` |
| Loading model picker | モデル選択を読み込み中 | thread-and-compose (label) | `src/bb-0.51-03.json` |
| Loading models | モデルを読み込み中 | ModelReasoningMenu, thread-and-compose (text, label) | `src/bb-0.51-03.json` |
| Loading models from the selected machine... | 選択したマシンからモデルを読み込み中… | root-compose (text) | `src/bb-0.51-03.json` |
| Loading models... | モデルを読み込み中… | root-compose, thread-and-compose, thread-detail (text) | `src/bb-0.51-03.json` |
| Loading more… | さらに読み込み中… | ToolsView, plugin skills (text) | `src/bb-0.51-03.json` |
| Loading new tab | 新しいタブを読み込み中 | workspace-route (aria-label) | `src/bb-0.51-03.json` |
| Loading older messages... | 以前のメッセージを読み込み中… | thread-detail (text) | `src/bb-0.51-03.json` |
| Loading older messages… | 以前のメッセージを読み込み中… | thread-detail (text) | `src/bb-0.51-03.json` |
| Loading page | ページを読み込み中 | index (aria-label) | `src/bb-0.51-03.json` |
| Loading PDF… | PDF を読み込み中… | plugin pdf-preview (text) | `src/bb-0.51-08.json` |
| Loading plugin | プラグインを読み込み中 | ToolsView (message) | `src/bb-0.51-03.json` |
| Loading plugin settings… | プラグイン設定を読み込み中… | ToolsView (text) | `src/bb-0.51-03.json` |
| Loading plugins | プラグインを読み込み中 | ToolsView (text, message) | `src/bb-0.51-03.json` |
| Loading preview… | プレビューを読み込み中… | FilePreview (text) | `src/bb-0.51-03.json` |
| Loading projects… | プロジェクトを読み込み中… | plugin environment-git-worktree, root-compose (text) | `src/bb-0.51-03.json` |
| Loading prompts timed out. Try again. | プロンプトの読み込みがタイムアウトしました。もう一度お試しください。 | plugin prompt-library (text) | `src/bb-0.51-08.json` |
| Loading provider usage… | プロバイダーの使用量を読み込み中… |  | `core.json` |
| Loading providers… | プロバイダーを読み込み中… | SettingsView (text) | `src/bb-0.51-03.json` |
| Loading queued messages | キュー内のメッセージを読み込み中 | thread-detail (aria-label) | `src/bb-0.51-03.json` |
| Loading reasoning levels | 推論レベルを読み込み中 | ModelReasoningMenu (aria-label) | `src/bb-0.51-03.json` |
| Loading registry skill | レジストリのスキルを読み込み中 | plugin skills (message) | `src/bb-0.51-03.json` |
| Loading runs | 実行履歴を読み込み中 | plugin automations (aria-label) | `src/bb-0.52-03.json` |
| Loading servers | サーバーを読み込み中 | plugin server-switcher (aria-label) | `src/bb-0.51-08.json` |
| Loading settings navigation | 設定のナビゲーションを読み込み中 | index (aria-label) | `src/bb-0.51-03.json` |
| Loading sidebar customization | サイドバーのカスタマイズを読み込み中 | SidebarNavigationCustomize (aria-label) | `src/bb-0.51-03.json` |
| Loading sidebar navigation | サイドバーのナビゲーションを読み込み中 | index, plugin thread-list (aria-label) | `src/bb-0.51-03.json` |
| Loading skill | スキルを読み込み中 | plugin provider-claude-code, plugin skills (message, pending) | `src/bb-0.51-03.json` |
| Loading skills | スキルを読み込み中 | plugin skills (message) | `src/bb-0.51-03.json` |
| Loading skills.sh skills | skills.sh のスキルを読み込み中 | plugin skills (text) | `src/bb-0.51-03.json` |
| Loading storage | ストレージを読み込み中 | plugin storage-retention (aria-label) | `src/bb-0.51-08.json` |
| Loading subagent activity... | サブエージェントのアクティビティを読み込み中… | thread-detail (text) | `src/bb-0.51-03.json` |
| Loading terminal | ターミナルを読み込み中 | workspace-route (aria-label) | `src/bb-0.51-03.json` |
| Loading the changelog… | 変更履歴を読み込み中… | SettingsView (text) | `src/bb-0.51-03.json` |
| Loading the connections… | 接続を読み込み中… | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Loading the project's execution defaults... | プロジェクトの実行時のデフォルトを読み込み中… | root-compose (text) | `src/bb-0.51-03.json` |
| Loading the registry… | レジストリを読み込み中… | plugin provider-acp (text) | `src/bb-0.51-08.json` |
| Loading the tools… | ツールを読み込み中… | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Loading thread | スレッドを読み込み中 | index (aria-label) | `src/bb-0.51-03.json` |
| Loading thread info | スレッド情報を読み込み中 | index (aria-label) | `src/bb-0.51-03.json` |
| Loading threads | スレッドを読み込み中 | CommandPaletteDialog, ThreadSearchPaletteMode (label, text) | `src/bb-0.51-03.json` |
| Loading threads… | スレッドを読み込み中… | ThreadInfoEntries (label) | `src/bb-0.51-03.json` |
| Loading turn details... | ターンの詳細を読み込み中… | thread-detail (text) | `src/bb-0.51-03.json` |
| Loading usage… | 使用量を読み込み中… | plugin provider-usage (text, loading) | `src/bb-0.51-08.json` |
| Loading vaults… | 保管庫を読み込み中… | plugin docs (text) | `src/bb-0.51-08.json` |
| Loading worktrees... | ワークツリーを読み込み中… | plugin environment-git-worktree (text) | `src/bb-0.51-08.json` |
| Loading... | 読み込み中… | plugin connect, plugin tailscale, plugin tasks +1 (text) | `src/bb-0.51-03.json` |
| Loading… | 読み込み中… | MachineSettingsView, ProjectDetailSettingsView, ProjectsSettingsSection +15 (text, message, placeholder +1) | `src/bb-0.51-03.json` |
| Local | ローカル | ToolsView, plugin-frontend (category, text) | `src/bb-0.51-03.json` |
| Local and remote branches to compare an environment against. | 環境の比較対象にできるローカルブランチとリモートブランチ。 | plugin git, thread-detail (experimental\_description) | `src/bb-0.51-03.json` |
| Local command | ローカルコマンド | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Local commands come in a later version (phase 2). | ローカルコマンドは今後のバージョン（フェーズ2）で対応します。 | plugin mcp-gateway (reason) | `src/bb-0.52-02.json` |
| Local commits pending merge. | ローカルのコミットがマージ待ちです。 | plugin git (text) | `src/bb-0.52-03.json` |
| Local editor integration | ローカルエディターとの連携 | SettingsView (label) | `src/bb-0.51-03.json` |
| Local host daemon is unavailable. | ローカルホストデーモンを利用できません。 | plugin-frontend (text) | `src/bb-0.51-03.json` |
| Local network | ローカルネットワーク | server (displayName) | `src/bb-0.52-popovers.json` |
| Local UTF-8 file containing the complete proposed Markdown | 提案する Markdown 全体を含むローカルの UTF-8 ファイル | plugin docs (description) | `src/bb-0.52-02.json` |
| Login session was not found. Start again. | ログインセッションが見つかりません。最初からやり直してください。 | plugin account-pool (message) | `src/bb-0.51-10.json` |
| Looked for MCP servers to import | インポートできる MCP サーバーを検索しました | plugin mcp-gateway (completed) | `src/bb-0.52-02.json` |
| Looking for git repos you've touched recently… | 最近使った Git リポジトリを探しています… | OnboardingFirstRun (text) | `src/bb-0.51-03.json` |
| Looking for MCP servers to import | インポートできる MCP サーバーを検索中 | plugin mcp-gateway (pending) | `src/bb-0.52-02.json` |
| Looking for servers… | サーバーを検索中… | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Low | 低 | plugin bb-harness, plugin provider-claude-code, plugin provider-codex +3 (label, low) | `src/bb-0.51-03.json` |
| Lower CPU, faster startup, and steadier turns — plus bb harness, MCP connections, device sign-in, and bulk reply | CPU 使用率の低下、起動の高速化、ターンの安定化 — さらに bb harness、MCP 接続、デバイスのサインイン、一括返信 | SettingsView (headline) | `src/bb-0.52-01.json` |
| Lower numbers come first in the failover order. Ties follow the order accounts were added. Existing conversations stay pinned. | フェイルオーバーの順序では小さい数字が先になります。同じ数字の場合はアカウントを追加した順です。既存の会話は固定されたままです。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Machine | マシン | ProjectPathDialog, TerminalHostSelector, ThreadInfoEntries +3 (aria-label, cardRow.label, text +3) | `src/bb-0.51-03.json` |
| Machine cleanup failed | マシンのクリーンアップに失敗しました | plugin-frontend (cleanup-failed, text) | `src/bb-0.51-03.json` |
| Machine connected | マシンが接続されました | server (report.step) | `src/bb-0.52-05.json` |
| Machine creation cancelled | マシンの作成をキャンセルしました | index (text) | `src/bb-0.51-03.json` |
| Machine environment variable names must be unique | マシンの環境変数名は重複できません | index (message) | `src/bb-0.51-03.json` |
| Machine ids whose rows are collapsed. | 行が折りたたまれているマシンの ID。 | plugin thread-list (text) | `src/bb-0.51-08.json` |
| Machine information | マシン情報 | MachineSettingsView (title) | `src/bb-0.51-03.json` |
| Machine is no longer paired. | マシンのペアリングは解除されています。 | MachineSettingsView (text) | `src/bb-0.51-03.json` |
| Machine is paused | マシンは一時停止中です |  | `src/bb-0.52-templates.json` |
| Machine is pausing… | マシンを一時停止しています… |  | `src/bb-0.52-templates.json` |
| Machine is resuming… | マシンを再開しています… |  | `src/bb-0.52-templates.json` |
| Machine maintenance | マシンのメンテナンス | MachineSettingsView (aria-label) | `src/bb-0.51-03.json` |
| Machine name | マシン名 | MachineRenameDialog, plugin thread-list (aria-label, label) | `src/bb-0.51-03.json` |
| Machine name or id (defaults to the server, or first online machine) | マシン名または ID（デフォルトはサーバー、または最初のオンラインのマシン） | plugin mcp-gateway (description) | `src/bb-0.52-02.json` |
| Machine operating system | マシンの OS | AddMachineDialog (aria-label) | `src/bb-0.51-03.json` |
| Machine preservation is interrupting this turn. Its result is not a successful completion. Continue with a new turn after the machine resumes. | マシンの保全によってこのターンは中断されます。その結果は正常な完了ではありません。マシンが再開したら新しいターンで続けてください。 |  | `src/bb-0.52-notices.json` |
| Machine removal in progress | マシンを削除しています | plugin-frontend (removing, text) | `src/bb-0.51-03.json` |
| Machine removed | マシンを削除しました | plugin-frontend, plugin git (removed, text) | `src/bb-0.51-03.json` |
| Machine setup cancelled | マシンのセットアップをキャンセルしました | AddMachineDialog (text) | `src/bb-0.51-03.json` |
| Machine setup closed | マシンのセットアップを閉じました | AddMachineDialog (text) | `src/bb-0.51-03.json` |
| Machine status | マシンの状態 | thread-detail (ariaLabel) | `src/bb-0.51-03.json` |
| Machine storage | マシンのストレージ | plugin storage-retention (text, title) | `src/bb-0.51-08.json` |
| Machine suspension was interrupted; recovery will use the last persisted provider resource. | マシンの一時停止が中断されました。復旧には、最後に保存されたプロバイダーのリソースが使われます。 | server (statusMessage) | `src/bb-0.52-05.json` |
| Machine tokens | マシントークン | plugin account-pool (label, title) | `src/bb-0.52-03.json` |
| Machine type | マシンの種類 | MachineSettingsView (title) | `src/bb-0.52-01.json` |
| Machine whose checkout to set, as \`bb host list\` prints its id; optional when the project has one checkout | 作業コピーを設定するマシン（\`bb host list\` が表示する ID）。プロジェクトの作業コピーが1つだけなら省略できます | plugin environment-git-worktree (description) | `src/bb-0.51-10.json` |
| Machine: Loading… | マシン：読み込み中… |  | `core.json` |
| Machine: No machines | マシン：マシンがありません |  | `core.json` |
| Machines | マシン | ProjectDetailSettingsView, index, plugin theme-preview +2 (heading, label) | `src/bb-0.51-03.json` |
| Machines and apps use this address to reach the server on | マシンとアプリは、このアドレスを使って次のマシン上のサーバーに接続します： | MachineRenameDialog (text) | `src/bb-0.51-03.json` |
| Machines cannot reach this bb yet | マシンはまだこの bb に接続できません | root-compose (text, title) | `src/bb-0.51-03.json` |
| Machines learn every route in Settings → Machines (such as bb connect, Tailscale, the local network or your own address) and connect over the highest one in your order that answers, moving to the next when it stops working. Lets you add a Local network route. Applies when each machine next connects. | マシンは「設定 → マシン」のすべてのルート（bb connect、Tailscale、ローカルネットワーク、独自のアドレスなど）を受け取り、設定した順序で応答した最上位のルートで接続し、使えなくなると次のルートに切り替えます。ローカルネットワークのルートを追加できるようになります。各マシンが次に接続したときに適用されます。 |  | `src/bb-0.51-03.json` |
| Machines learn every route in Settings → Machines (such as bb connect, Tailscale, the local network or your own address) and connect over the highest one in your order that answers. Adds Settings → Devices, where you sign in other browsers, phones and computers and can require sign-in, which the Local network route needs. Turning this off also turns off Require sign-in. | マシンは「設定 → マシン」のすべてのルート（bb connect、Tailscale、ローカルネットワーク、独自のアドレスなど）を受け取り、設定した順序で応答した最上位のルートで接続します。「設定 → デバイス」が追加され、他のブラウザー、スマートフォン、コンピューターをサインインさせたり、ローカルネットワークのルートに必要なサインインの必須化を設定したりできます。これをオフにすると「サインインを必須にする」もオフになります。 | SettingsView (description) | `src/bb-0.52-01.json` |
| Machines offline | オフラインのマシン | sidebar-update-preferences (text) | `src/bb-0.51-03.json` |
| macOS or Linux | macOS または Linux | AddMachineDialog (label) | `src/bb-0.51-07.json` |
| Main | メイン | plugin-frontend (aria-label) | `src/bb-0.51-03.json` |
| Make bb yours | bb を自分好みに | OnboardingFirstRun (title) | `src/bb-0.51-03.json` |
| Make default | デフォルトにする | plugin bb-harness (text) | `src/bb-0.52-03.json` |
| Make sure no agent is still working in them. This can’t be undone. | まだ作業中のエージェントがいないことを確認してください。この操作は元に戻せません。 | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| Make the selected BB guide skills available to agents. | 選択した BB guide のスキルをエージェントが使えるようにします。 | plugin bb-guide (description) | `src/bb-0.51-10.json` |
| Making a code… | コードを作成中… | SettingsView (text) | `src/bb-0.52-01.json` |
| Manage | 管理 | plugin mcp-gateway, plugin tasks (text) | `src/bb-0.51-08.json` |
| Manage bb cloud AI for titles, commit messages, and voice input | タイトル、コミットメッセージ、音声入力に使う bb cloud AI を管理 | plugin bb-ai (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Manage Claude and Codex accounts and inspect the Account Pooler hub | Claude と Codex のアカウントを管理し、Account Pooler のハブを確認 | plugin account-pool (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Manage mobile, web, and desktop notifications | モバイル、Web、デスクトップの通知を管理 | plugin push-notifications (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Manage pending automatic provider retries | 保留中のプロバイダーの自動再試行を管理 | plugin provider-retry (cli.register.summary) | `src/bb-0.52-capabilities.json` |
| Manage scheduled bb work across projects and folders. Automations run recurring or one-time tasks without manual prompting. | プロジェクトやフォルダーをまたいで、スケジュールされた bb の作業を管理します。オートメーションは、手動でプロンプトを送らなくても定期または1回限りのタスクを実行します。 | plugin automations (description) | `src/bb-0.51-11.json` |
| Managed in | 管理場所： | ProjectsSettingsSection (text) | `src/bb-0.51-03.json` |
| Manual | 手動 | AddMachineDialog, plugin tasks, server (text, displayName, manual) | `src/bb-0.51-03.json` |
| Manual compact buffer | 手動圧縮バッファ |  | `src/claude-code-context.json` |
| Manual install | 手動インストール | plugin provider-acp (manual-install) | `src/bb-0.51-08.json` |
| Mark a file Viewed at a revision returned by files. | files が返したリビジョンの時点でファイルを「確認済み」にします。 | plugin git, thread-detail (experimental\_description) | `src/bb-0.51-03.json` |
| Mark read | 既読にする | index (label) | `src/bb-0.51-03.json` |
| Mark read / unread | 既読／未読にする | index (title) | `src/bb-0.51-03.json` |
| Mark ready | 準備完了にする | plugin github-pr-status (text) | `src/bb-0.51-08.json` |
| Mark ready for review | レビュー可能にする | plugin github-pr-status (text, textValue) | `src/bb-0.51-08.json` |
| Mark the environment's draft pull request ready for review. | 環境の下書きのプルリクエストをレビュー可能にします。 | plugin-frontend, plugin github-pr-status (experimental\_description) | `src/bb-0.51-03.json` |
| Mark the focused thread read or unread. | フォーカス中のスレッドを既読または未読にします。 | app-command-metadata (text) | `src/bb-0.51-03.json` |
| Mark thread read or unread | スレッドを既読／未読にする | app-command-metadata (text) | `src/bb-0.51-03.json` |
| Mark unread | 未読にする | index (label) | `src/bb-0.51-03.json` |
| Markdown view mode | Markdown の表示モード | FilePreview (text) | `src/bb-0.51-03.json` |
| Marketplace | マーケットプレイス | ToolsView (label) | `src/bb-0.51-03.json` |
| Marketplace link copied | マーケットプレイスのリンクをコピーしました | ToolsView (successMessage) | `src/bb-0.51-03.json` |
| Marketplace refreshed | マーケットプレイスを更新しました | SettingsView (text) | `src/bb-0.51-03.json` |
| Marketplace removed | マーケットプレイスを削除しました | SettingsView (text) | `src/bb-0.51-03.json` |
| Marketplace source | マーケットプレイスのソース | SettingsView (aria-label) | `src/bb-0.51-03.json` |
| Marketplace subdirectory | マーケットプレイスのサブディレクトリ | SettingsView (aria-label) | `src/bb-0.51-03.json` |
| Marking pull request ready | プルリクエストを準備完了にしています | plugin github-pr-status (loading) | `src/bb-0.51-08.json` |
| Marking... | 設定しています… | plugin github-pr-status (text) | `src/bb-0.51-08.json` |
| Match case | 大文字と小文字を区別 | ThreadTerminalView (aria-label) | `src/bb-0.51-03.json` |
| Max | 最大 | plugin account-pool, plugin bb-harness, plugin provider-claude-code +3 (label, max) | `src/bb-0.51-03.json` |
| Max effort plus automatic task delegation. | 最大の推論レベルに加え、タスクの自動委任。 | plugin provider-codex (description) | `src/bb-0.51-10.json` |
| max-h-\[240px\] | *kept in English on purpose* | thread-detail (summary) | `src/bb-0.51-07.json` |
| Maximize pane | ペインを最大化 | workspace-route (text) | `src/bb-0.51-03.json` |
| Maximize the focused chat pane or restore its split layout. | フォーカス中のチャットペインを最大化するか、分割レイアウトに戻します。 | app-command-metadata (text) | `src/bb-0.51-03.json` |
| Maximum active runs | 最大同時実行数 | plugin workflows (label) | `src/bb-0.51-10.json` |
| Maximum agent calls | 最大エージェント呼び出し数 | plugin workflows (label) | `src/bb-0.51-10.json` |
| Maximum automatic wait | 自動待機の最大時間 | plugin provider-retry (label) | `src/bb-0.51-10.json` |
| Maximum notification bytes | 最大通知バイト数 | plugin workflows (label) | `src/bb-0.51-10.json` |
| Maximum turns reached | ターン数の上限に達しました |  | `src/bb-0.52-04.json` |
| Maximum UTF-8 size of a completion notification (1024-262144). | 完了通知の最大 UTF-8 サイズ（1024〜262144）。 | plugin workflows (description) | `src/bb-0.51-10.json` |
| MB | *kept in English on purpose* | SettingsView (text) | `src/bb-0.51-03.json` |
| MCP connections | MCP 接続 | SettingsView, plugin mcp-gateway (label, title) | `src/bb-0.52-01.json` |
| MCP connections \[Early access\] | MCP 接続 \[早期アクセス\] | marketplace, plugin mcp-gateway (displayName, manifest.name) | `src/bb-0.52-01.json` |
| MCP HTTP request failed | MCP の HTTP リクエストに失敗しました | plugin provider-acp (message) | `src/bb-0.52-02.json` |
| MCP in | MCP： | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| MCP server | MCP サーバー | marketplace, plugin mcp, plugin mcp-gateway +2 (detail, displayName, manifest.name) | `src/bb-0.51-08.json` |
| MCP server · tool call approval | MCP サーバー · ツール呼び出しの承認 | plugin provider-codex (detail) | `src/bb-0.51-08.json` |
| MCP server, bb CLI install, and Settings search | MCP サーバー、bb CLI のインストール、設定の検索 | SettingsView (headline) | `src/bb-0.51-03.json` |
| MCP tools | MCP ツール |  | `src/claude-code-context.json` |
| Med | 中 | ModelReasoningMenu (text) | `src/bb-0.51-03.json` |
| Medium | 中 | plugin bb-harness, plugin provider-claude-code, plugin provider-codex +4 (description, label, medium +1) | `src/bb-0.51-03.json` |
| Memory | メモリ | marketplace, plugin memory, plugin plugin-api-docs (text, displayName, firstParty +2) | `src/bb-0.51-08.json` |
| Memory \& Context | メモリとコンテキスト | marketplace (displayName) | `src/bb-0.51-08.json` |
| Memory (MiB) | メモリ（MiB） | plugin environment-modal-sandbox (text) | `src/bb-0.51-08.json` |
| Memory details | メモリの詳細 | plugin memory (aria-label) | `src/bb-0.51-08.json` |
| Memory files | メモリファイル |  | `src/claude-code-context.json` |
| Memory importance | メモリの重要度 | plugin memory (aria-label) | `src/bb-0.51-08.json` |
| Memory kind | メモリの種類 | plugin memory (aria-label) | `src/bb-0.51-08.json` |
| Memory summary | メモリの要約 | plugin memory (aria-label) | `src/bb-0.51-08.json` |
| Memory tags | メモリのタグ | plugin memory (aria-label) | `src/bb-0.51-08.json` |
| Mention a task or thread | タスクまたはスレッドをメンション | plugin tasks (aria-label) | `src/bb-0.51-08.json` |
| Mention thread | スレッドをメンション | index (label) | `src/bb-0.51-03.json` |
| Menu | メニュー | index, plugin account-pool, plugin automations +13 (text, srLabel) | `src/bb-0.51-03.json` |
| Merge | マージ | plugin environment-project-checkout, plugin github-pr-status (label, text) | `src/bb-0.51-08.json` |
| Merge base | マージベース | plugin git (text, label) | `src/bb-0.51-08.json` |
| Merge pull request | プルリクエストをマージ | plugin github-pr-status (mobileTitle) | `src/bb-0.51-08.json` |
| Merge the environment's pull request with the given method. | 指定した方法で環境のプルリクエストをマージします。 | plugin-frontend, plugin github-pr-status (experimental\_description) | `src/bb-0.51-03.json` |
| MERGED | マージ済み | plugin github (merged) | `src/bb-0.51-08.json` |
| Merged | マージ済み | plugin github-pr-status, plugin tasks, plugin theme-preview (text, label) | `src/bb-0.51-08.json` |
| merged | マージ済み<br>*only as the word of bb's markup "github-pr-state"* | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it | `context.json` |
| merged | マージ済み<br>*only in the plugin "bb--github-pr-status"* | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) | `context.json` |
| Merging pull request | プルリクエストをマージしています | plugin github-pr-status (merge) | `src/bb-0.51-08.json` |
| Mermaid diagram | Mermaid 図 | thread-detail (aria-label, text) | `src/bb-0.51-03.json` |
| Message | メッセージ | ThreadOutline (text) | `src/bb-0.51-03.json` |
| Message actions | メッセージの操作 | plugin plugin-api-docs, thread-detail (aria-label, mobileTitle, title) | `src/bb-0.51-03.json` |
| Message from | 送信元： | thread-detail (text) | `src/bb-0.51-03.json` |
| Message link copied | メッセージのリンクをコピーしました | thread-detail (text) | `src/bb-0.51-03.json` |
| Message metadata | メッセージのメタデータ | plugin plugin-api-docs, thread-detail (text, title) | `src/bb-0.51-03.json` |
| Message not found | メッセージが見つかりません | thread-detail (text) | `src/bb-0.51-03.json` |
| Messaged agent | エージェントにメッセージを送りました | plugin provider-claude-code, plugin provider-codex (completed) | `src/bb-0.51-10.json` |
| Messages | メッセージ |  | `src/claude-code-context.json` |
| Messages above send together | 上記のメッセージはまとめて送信されます | QueuedMessagesList (aria-label, text) | `src/bb-0.51-03.json` |
| Messaging agent | エージェントにメッセージを送信中 | plugin provider-claude-code, plugin provider-codex (pending) | `src/bb-0.51-10.json` |
| Meta (Muse subscription) | Meta（Muse サブスクリプション） | plugin bb-harness (name) | `src/bb-0.52-extractor.json` |
| Meta device authorization expired. Please restart login. | Meta のデバイス認可が期限切れになりました。ログインをやり直してください。 | plugin bb-harness (message) | `src/bb-0.52-02.json` |
| Meta login was denied. | Meta へのログインが拒否されました。 | plugin bb-harness (message) | `src/bb-0.52-02.json` |
| Metadata | メタデータ | plugin thread-list (text) | `src/bb-0.51-08.json` |
| Metered fallback stored in the Account Pooler's protected secret directory. | Account Pooler の保護されたシークレットディレクトリに保存された従量課金のフォールバックです。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Metered fallback, never routes first | 従量課金のフォールバック。最初に振り分けられることはありません | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Method not allowed. | 許可されていないメソッドです。 | plugin mcp-gateway, plugin mcp (message) | `src/bb-0.51-10.json` |
| Microphone | マイク | MicrophonePreferences, SettingsView, plugin-frontend +1 (aria-label, text, title) | `src/bb-0.51-03.json` |
| Microphone devices unavailable | マイクデバイスを利用できません | thread-and-compose (text) | `src/bb-0.51-03.json` |
| Microphone disconnected during recording. Choose another microphone. | 録音中にマイクが切断されました。別のマイクを選んでください。 | thread-and-compose (text) | `src/bb-0.51-03.json` |
| Microphone disconnected. Switching to an available microphone… | マイクが切断されました。利用可能なマイクに切り替えています… | thread-and-compose (text) | `src/bb-0.51-03.json` |
| Microphone is not providing audio. Check your microphone or choose another. | マイクから音声が入力されていません。マイクを確認するか、別のマイクを選んでください。 | thread-and-compose (text) | `src/bb-0.51-03.json` |
| Microphone is unavailable or already in use | マイクを利用できないか、すでに使用中です | thread-and-compose (text) | `src/bb-0.51-03.json` |
| Microphone permission denied | マイクへのアクセスが拒否されました | thread-and-compose (text) | `src/bb-0.51-03.json` |
| Microphone warning: open voice preferences | マイクの警告：音声設定を開く | plugin-frontend (text) | `src/bb-0.51-03.json` |
| Missed its run time. Edit to reschedule. | 実行時刻を過ぎました。スケジュールし直すには編集してください。 | plugin automations (disabledReason, text) | `src/bb-0.52-03.json` |
| Missing | 不足 | ToolsView (label) | `src/bb-0.51-03.json` |
| Missing core segment parent-thread | *kept in English on purpose* | thread-detail (text) | `src/bb-0.51-03.json` |
| missing — assignee, label | 未設定 — assignee、label<br>*only as the word of bb's markup "github-suggestion-hint"* | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) | `context.json` |
| Mixed | 混在 | index, plugin push-notifications, thread-and-compose (detail, text) | `src/bb-0.51-03.json` |
| Mobile | モバイル | index (label) | `src/bb-0.51-03.json` |
| Mobile app downloads | モバイルアプリのダウンロード | SettingsView (aria-label) | `src/bb-0.51-03.json` |
| Mobile apps | モバイルアプリ | index (label) | `src/bb-0.51-03.json` |
| Mobile notifications | モバイル通知 | plugin push-notifications (label) | `src/bb-0.51-10.json` |
| Mobile pairing code | モバイルのペアリングコード | plugin connect (aria-label, label) | `src/bb-0.52-03.json` |
| Modal app name | Modal のアプリ名 | plugin environment-modal-sandbox (label) | `src/bb-0.51-10.json` |
| Modal image ID | Modal のイメージ ID | plugin environment-modal-sandbox (text, label) | `src/bb-0.51-08.json` |
| Modal Sandbox \[Experimental\] | Modal Sandbox \[試験運用\] | marketplace, plugin environment-modal-sandbox, plugin plugin-api-docs (displayName, firstParty, manifest.name) | `src/bb-0.51-11.json` |
| Modal sandbox options | Modal サンドボックスのオプション | plugin environment-modal-sandbox (aria-label) | `src/bb-0.51-08.json` |
| Modal token id | Modal のトークン ID | plugin environment-modal-sandbox (label) | `src/bb-0.51-10.json` |
| Modal token secret | Modal のトークンシークレット | plugin environment-modal-sandbox (label) | `src/bb-0.51-10.json` |
| Model | モデル | ModelReasoningMenu, ProjectDetailSettingsView, plugin tasks +1 (text, label) | `src/bb-0.51-03.json` |
| Model fallback | モデルのフォールバック | thread-detail (ariaLabel, text) | `src/bb-0.51-03.json` |
| Model id the provider accepts; defaults to the calling thread, project, or provider default | プロバイダーが受け付けるモデル ID。デフォルトは呼び出し元のスレッド、プロジェクト、またはプロバイダーの既定値です | plugin automations (description) | `src/bb-0.52-02.json` |
| Model providers | モデルプロバイダー | plugin bb-harness (title) | `src/bb-0.52-03.json` |
| Model refused the request | モデルがリクエストを拒否しました | plugin provider-claude-code (summary) | `src/bb-0.52-notices.json` |
| Model sign-ins | モデルのサインイン | plugin bb-harness (title) | `src/bb-0.52-01.json` |
| Models | モデル | ModelReasoningMenu (text) | `src/bb-0.51-03.json` |
| Modified | 変更済み | plugin git (label) | `src/bb-0.51-08.json` |
| Monaco: copy path of current file | Monaco: 現在のファイルのパスをコピー | plugin monaco-editor (title) | `src/bb-0.52-templates.json` |
| Monaco: copy relative path of current file | Monaco: 現在のファイルの相対パスをコピー | plugin monaco-editor (title) | `src/bb-0.52-templates.json` |
| Monaco: fold level 1 | Monaco: レベル 1 まで折りたたむ |  | `src/bb-0.52-templates.json` |
| Monaco: fold level 2 | Monaco: レベル 2 まで折りたたむ |  | `src/bb-0.52-templates.json` |
| Monaco: fold level 3 | Monaco: レベル 3 まで折りたたむ |  | `src/bb-0.52-templates.json` |
| Monaco: fold level 4 | Monaco: レベル 4 まで折りたたむ |  | `src/bb-0.52-templates.json` |
| Monaco: fold level 5 | Monaco: レベル 5 まで折りたたむ |  | `src/bb-0.52-templates.json` |
| Monaco: fold recursively | Monaco: 再帰的に折りたたむ | plugin monaco-editor (text) | `src/bb-0.52-templates.json` |
| Monaco: sort selected lines ascending | Monaco: 選択した行を昇順に並べ替え | plugin monaco-editor (text) | `src/bb-0.52-templates.json` |
| Monaco: sort selected lines descending | Monaco: 選択した行を降順に並べ替え | plugin monaco-editor (text) | `src/bb-0.52-templates.json` |
| Monaco: unfold all | Monaco: すべて展開 | plugin monaco-editor (text) | `src/bb-0.52-templates.json` |
| Monaco: unfold at cursor | Monaco: カーソル位置で展開 | plugin monaco-editor (text) | `src/bb-0.52-templates.json` |
| Monaco: unfold recursively | Monaco: 再帰的に展開する | plugin monaco-editor (text) | `src/bb-0.52-templates.json` |
| Monitored | 監視しました | plugin provider-claude-code (completed) | `src/bb-0.51-10.json` |
| Monitoring | 監視中 | plugin provider-claude-code (pending) | `src/bb-0.51-10.json` |
| Monthly | 月間 | plugin provider-acp (label) | `src/bb-0.51-10.json` |
| Monthly usage | 月間使用量 |  | `core.json` |
| More | その他 | index, plugin navigation, plugin thread-list (text, label, mobileTitle) | `src/bb-0.51-03.json` |
| More actions | その他の操作 | plugin-frontend, plugin git, thread-detail (aria-label, text) | `src/bb-0.51-03.json` |
| More agents, more models, redesigned Settings | エージェントとモデルの追加、設定画面の刷新 | SettingsView (headline) | `src/bb-0.51-03.json` |
| More footer actions | フッターのその他の操作 | index (aria-label, mobileTitle) | `src/bb-0.51-03.json` |
| More from this author | この作成者のほかのプラグイン | ToolsView (label) | `src/bb-0.51-03.json` |
| More keys to copy with --apply | --apply でコピーする追加のキー | plugin mcp-gateway (description) | `src/bb-0.52-02.json` |
| More machines | その他のマシン |  | `src/bb-0.52-templates.json` |
| More machines options | その他のマシンのオプション |  | `src/bb-0.52-templates.json` |
| More menu | その他のメニュー | SidebarFooterCustomize (label) | `src/bb-0.51-03.json` |
| More menu items | その他のメニュー項目 | SidebarFooterCustomize (aria-label) | `src/bb-0.51-03.json` |
| More models | 他のモデル | ModelReasoningMenu (text) | `src/bb-0.51-03.json` |
| More plugin actions | プラグインのその他の操作 | plugin-frontend (aria-label, mobileTitle) | `src/bb-0.51-03.json` |
| More plugins | その他のプラグイン | index (label) | `src/bb-0.51-03.json` |
| More projects | その他のプロジェクト |  | `src/bb-0.52-templates.json` |
| More projects options | その他のプロジェクトのオプション |  | `src/bb-0.52-templates.json` |
| More sections | その他のセクション |  | `src/bb-0.52-templates.json` |
| More sections options | その他のセクションのオプション |  | `src/bb-0.52-templates.json` |
| More terminal keys | その他のターミナルキー | ThreadTerminalView (label) | `src/bb-0.51-03.json` |
| More update options | その他の更新オプション | SettingsView (triggerLabel) | `src/bb-0.51-03.json` |
| Most first | 多い順 | ToolsView (desc) | `src/bb-0.51-03.json` |
| Move | 移動 | workspace-route (text) | `src/bb-0.51-03.json` |
| Move an archived thread to cold storage: write it to a file and remove it from bb's database | アーカイブ済みのスレッドをコールドストレージに移します：ファイルに書き出し、bb のデータベースから削除します | plugin storage-retention (summary) | `src/bb-0.51-10.json` |
| Move archived threads to cold storage | アーカイブ済みのスレッドをコールドストレージに移動 | plugin storage-retention (coldStoreAfterDays, label) | `src/bb-0.51-08.json` |
| Move bottom | 最下部へ移動 | workspace-route (label) | `src/bb-0.51-03.json` |
| Move left | 左へ移動 | workspace-route (label) | `src/bb-0.51-03.json` |
| Move pane | ペインを移動 | workspace-route (aria-label) | `src/bb-0.51-03.json` |
| Move right | 右へ移動 | workspace-route (label) | `src/bb-0.51-03.json` |
| Move server here | サーバーをここに移動 | MachineRenameDialog, SettingsView (text, label) | `src/bb-0.51-03.json` |
| Move steps | 移行の手順 | ServerMoveOverlayController (aria-label) | `src/bb-0.51-03.json` |
| Move the bb server to another machine from Settings → Machines, and export or import server data with bb server. | 「設定 → マシン」から bb サーバーを別のマシンに移行できます。サーバーデータのエクスポートとインポートは bb server で行います。 | SettingsView (description) | `src/bb-0.51-03.json` |
| Move the server to | サーバーの移行先： | MachineRenameDialog (text) | `src/bb-0.51-03.json` |
| Move to project | プロジェクトへ移動 | plugin tasks (aria-label, text) | `src/bb-0.51-08.json` |
| Move to project… | プロジェクトへ移動… | plugin tasks (placeholder) | `src/bb-0.51-08.json` |
| Move to section | セクションへ移動 | plugin thread-list (label, title) | `src/bb-0.51-08.json` |
| Move to top level | 最上位に移動 | plugin docs (text) | `src/bb-0.51-08.json` |
| Move top | 最上部へ移動 | workspace-route (label) | `src/bb-0.51-03.json` |
| Moved file | ファイルを移動しました | plugin provider-acp (completed) | `src/bb-0.51-10.json` |
| Moving attachments to the selected project... | 添付ファイルを選択したプロジェクトに移動しています… | root-compose (text) | `src/bb-0.51-03.json` |
| Moving file | ファイルを移動中 | plugin provider-acp (pending) | `src/bb-0.51-10.json` |
| Moving stops every running turn and pauses scheduled automations. | 移行すると、実行中のすべてのターンが停止し、スケジュールされたオートメーションは一時停止します。 | MachineRenameDialog (text) | `src/bb-0.51-03.json` |
| Moving… | 移動しています… | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| Multi-machine workflows and bb Connect | 複数マシンでのワークフローと bb Connect | SettingsView (headline) | `src/bb-0.51-03.json` |
| Multiple server routes and device sign-in | 複数のサーバールートとデバイスのサインイン | SettingsView (label) | `src/bb-0.52-01.json` |
| Must be above 0% and at most 100%. | 0% より大きく 100% 以下にしてください。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Must be an HTTP or HTTPS URL. | HTTP または HTTPS の URL にしてください。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Must be at most 1. | 1以下にしてください。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Must be greater than 0. | 0より大きくしてください。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Muted | ミュート | plugin push-notifications (muted) | `src/bb-0.51-08.json` |
| My skills | マイスキル | plugin skills (label, text) | `src/bb-0.51-03.json` |
| Name | 名前 | plugin docs, plugin environment-modal-sandbox, plugin mcp-gateway +1 (cardRow.label, text, label +1) | `src/bb-0.51-08.json` |
| Name cannot be empty. | 名前を空にすることはできません。 | index, plugin thread-list (text) | `src/bb-0.51-03.json` |
| Native Windows support, service tiers, and faster conversations | Windows のネイティブ対応、サービスティア、会話の高速化 | SettingsView (headline) | `src/bb-0.51-03.json` |
| Navigate to threads on creation | 作成時にスレッドへ移動 | SettingsView, thread-detail (text, title) | `src/bb-0.51-03.json` |
| Navigation | ナビゲーション | PluginChoiceSettings, SettingsSidebar, marketplace +5 (text, displayName, label +2) | `src/bb-0.51-03.json` |
| Navigation couldn't load. | ナビゲーションを読み込めませんでした。 | index (text) | `src/bb-0.51-03.json` |
| Navigation rail, reusable prompts, and notification controls | ナビゲーションレール、再利用できるプロンプト、通知の管理 | SettingsView (headline) | `src/bb-0.51-03.json` |
| Needs a key | キーが必要 | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Needs attention | 対応が必要 | ToolsView (label) | `src/bb-0.51-04.json` |
| needs attention | 対応が必要 |  | `core.json` |
| Needs configuration | 設定が必要 | ToolsView, plugin plugin-api-docs (anchor, text, label) | `src/bb-0.51-04.json` |
| Needs input | 入力が必要 | thread-detail (aria-label) | `src/bb-0.51-04.json` |
| Needs input only | 入力待ちのみ | plugin push-notifications (input-only) | `src/bb-0.51-08.json` |
| Needs its plugin's control | プラグイン側の操作が必要 | root-compose (text) | `src/bb-0.51-04.json` |
| Needs Keychain access to read its cookie encryption key. Approve the prompt and try again. | Cookie の暗号化キーを読み取るにはキーチェーンへのアクセスが必要です。確認ダイアログで許可してから、もう一度お試しください。 | plugin-frontend (needsKeychainApproval) | `src/bb-0.51-03.json` |
| needs setup | セットアップが必要 | ProjectDetailSettingsView, ProjectsSettingsSection (text) | `src/bb-0.51-07.json` |
| Needs sign-in | サインインが必要 | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| needs you | 対応が必要 | ToolsView (text) | `src/bb-0.51-07.json` |
| Network access | ネットワークアクセス | thread-detail (text) | `src/bb-0.51-04.json` |
| Never | なし | ThreadInfoEntries, plugin account-pool, plugin storage-retention +1 (text, description) | `src/bb-0.51-04.json` |
| Never refreshed | 未更新 | SettingsView (text) | `src/bb-0.51-04.json` |
| never used | 未使用 | plugin account-pool (meta) | `src/bb-0.52-03.json` |
| New | 新規 | TimelineFileDiffBlock, plugin-ui, plugin automations +3 (accessibleLabel, caption, text +2) | `src/bb-0.51-04.json` |
| New annotation | 新しい注釈 | plugin agent-annotations (text) | `src/bb-0.51-08.json` |
| New automation | 新しいオートメーション | plugin automations (label) | `src/bb-0.51-11.json` |
| New automation options | 「新しいオートメーション」のオプション |  | `src/bb-0.52-04.json` |
| New Backlog task | 新しいタスク（バックログ） |  | `src/bb-0.52-templates.json` |
| New bb skill | 新しい bb スキル | plugin skills (label) | `src/bb-0.51-04.json` |
| New bb skill options | 「新しい bb スキル」のオプション |  | `src/bb-0.52-04.json` |
| New branch | 新しいブランチ | plugin environment-project-checkout (text) | `src/bb-0.51-08.json` |
| New branch from: | 新しいブランチの起点： | plugin environment-project-checkout (text) | `src/bb-0.51-08.json` |
| New branch prefix | 新規ブランチのプレフィックス | SettingsView, thread-detail (text, title) | `src/bb-0.51-04.json` |
| New Canceled task | 新しいタスク（キャンセル済み） |  | `src/bb-0.52-templates.json` |
| New display name | 新しい表示名 | plugin mcp-gateway (description) | `src/bb-0.52-02.json` |
| New Done task | 新しいタスク（完了） |  | `src/bb-0.52-templates.json` |
| New folder | 新しいフォルダー | RemotePathBrowser, plugin docs (aria-label, text) | `src/bb-0.51-04.json` |
| New folder name | 新しいフォルダー名 | RemotePathBrowser, plugin tasks (aria-label, description) | `src/bb-0.51-04.json` |
| New folder… | 新しいフォルダー… | plugin tasks (text) | `src/bb-0.51-08.json` |
| New In Progress task | 新しいタスク（進行中） |  | `src/bb-0.52-templates.json` |
| New In Review task | 新しいタスク（レビュー中） |  | `src/bb-0.52-templates.json` |
| New issue | 新しい Issue | plugin github (text) | `src/bb-0.51-08.json` |
| New label | 新しいラベル | plugin tasks (text) | `src/bb-0.51-08.json` |
| New manual address | 新しい手動アドレス | AddMachineDialog (aria-label) | `src/bb-0.51-04.json` |
| New messages | 新しいメッセージ | thread-detail (aria-label) | `src/bb-0.51-04.json` |
| New note | 新しいメモ | plugin docs (aria-label, text) | `src/bb-0.51-08.json` |
| New panel tab | 新しいパネルタブ | app-command-metadata (text) | `src/bb-0.51-04.json` |
| New plugin | 新しいプラグイン | ToolsView (label) | `src/bb-0.51-04.json` |
| New plugin options | 「新しいプラグイン」のオプション |  | `src/bb-0.52-04.json` |
| New preset | 新しいプリセット | plugin tasks (text, title) | `src/bb-0.51-08.json` |
| New project | 新しいプロジェクト | plugin tasks, root-compose (text, title) | `src/bb-0.51-04.json` |
| New prompts won’t include messages above. Thread history and files are unchanged. | 新しいプロンプトには上のメッセージが含まれません。スレッドの履歴とファイルは変わりません。 |  | `src/bb-0.52-notices.json` |
| New section | 新しいセクション | plugin thread-list (text) | `src/bb-0.51-08.json` |
| New server address | 新しいサーバーアドレス | MachineRenameDialog, plugin mcp-gateway (text, description) | `src/bb-0.51-04.json` |
| New tab | 新しいタブ | thread-and-compose (label) | `src/bb-0.51-04.json` |
| New task | 新しいタスク | plugin tasks (aria-label, text, title) | `src/bb-0.51-08.json` |
| New thread | 新しいスレッド | app-command-metadata, index, plugin plugin-api-docs +4 (text, label, submitLabel) | `src/bb-0.51-04.json` |
| New thread in environment | 環境内に新しいスレッド | ThreadInfoEntries, index, plugin thread-list (aria-label, text, label +1) | `src/bb-0.51-04.json` |
| New thread in Personal | 「個人」セクションに新しいスレッド |  | `core.json` |
| New thread in Pinned | 「ピン留め」セクションに新しいスレッド |  | `core.json` |
| New thread in this environment | この環境に新しいスレッド | thread-detail (aria-label, text) | `src/bb-0.51-04.json` |
| New thread in Threads | 「スレッド」セクションに新しいスレッド |  | `core.json` |
| New thread options | 「新しいスレッド」のオプション |  | `src/bb-0.52-04.json` |
| New thread, open in split | 新しいスレッド、分割で開いています |  | `src/bb-0.52-templates.json` |
| New Todo task | 新しいタスク（ToDo） |  | `src/bb-0.52-templates.json` |
| New window | 新しいウィンドウ | app-command-metadata (text) | `src/bb-0.51-04.json` |
| New worktree | 新しいワークツリー | plugin automations, plugin environment-git-worktree, plugin tasks (new-worktree, text) | `src/bb-0.51-08.json` |
| Newest compatible | 互換性のある最新版 |  | `src/bb-0.52-04.json` |
| Newest first | 新しい順 | ToolsView (desc) | `src/bb-0.51-04.json` |
| Next | 次へ | plugin ask-user-question, plugin automations, plugin plugin-api-docs +3 (text) | `src/bb-0.51-04.json` |
| Next image | 次の画像 | plugin-sdk-thread-members (aria-label) | `src/bb-0.51-04.json` |
| Next match | 次の一致 | BrowserTabDeck, ThreadTerminalView (aria-label, label) | `src/bb-0.51-04.json` |
| Next New tab item | 新規タブの次の項目 | app-command-metadata (text) | `src/bb-0.51-04.json` |
| Next panel tab | 次のパネルタブ | app-command-metadata (text) | `src/bb-0.51-04.json` |
| Next question | 次の質問 | app-command-metadata, thread-detail (aria-label, text) | `src/bb-0.51-04.json` |
| Next run | 次回の実行 | plugin automations (iconLabel) | `src/bb-0.52-03.json` |
| Next slide | 次のスライド | ToolsView (text) | `src/bb-0.51-04.json` |
| Next tab | 次のタブ | ThreadSecondaryPanel (aria-label) | `src/bb-0.51-04.json` |
| Next task | 次のタスク | plugin tasks (aria-label) | `src/bb-0.51-08.json` |
| Next thread | 次のスレッド | app-command-metadata (text) | `src/bb-0.51-04.json` |
| Next week | 来週 | plugin tasks (text) | `src/bb-0.51-08.json` |
| No | いいえ | plugin mcp-gateway, plugin provider-acp, plugin provider-claude-code +3 (text, label) | `src/bb-0.51-04.json` |
| No accounts in the pool | プールにアカウントがありません | plugin account-pool (text) | `src/bb-0.52-03.json` |
| No accounts report usage yet. Configure accounts in the source plugin’s settings. | 使用量を報告しているアカウントはまだありません。ソースのプラグインの設定でアカウントを設定してください。 | plugin provider-usage (text) | `src/bb-0.51-08.json` |
| No accounts yet. | まだアカウントがありません。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| No activity yet. | まだアクティビティはありません。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| No agent matches that search. | その検索に一致するエージェントはありません。 | plugin provider-acp (text) | `src/bb-0.51-08.json` |
| No agents to show. | 表示するエージェントがありません。 | plugin provider-acp (text) | `src/bb-0.51-08.json` |
| No agents working right now | 現在作業中のエージェントはいません | plugin tasks (title) | `src/bb-0.51-08.json` |
| No answer | 回答なし | thread-detail (text) | `src/bb-0.51-04.json` |
| No apps are always allowed. | 常に許可されているアプリはありません。 | SettingsView (text) | `src/bb-0.51-04.json` |
| No archived threads match these filters. | これらのフィルターに一致するアーカイブ済みスレッドはありません。 | SettingsView (text) | `src/bb-0.51-04.json` |
| No archived threads match your search. | 検索に一致するアーカイブ済みスレッドはありません。 | SettingsView (text) | `src/bb-0.51-04.json` |
| No arguments | 引数なし | plugin provider-codex (text) | `src/bb-0.51-08.json` |
| No assignable users | 割り当てられるユーザーがいません | plugin github (text) | `src/bb-0.51-08.json` |
| No audio detected. Check your microphone or choose another. | 音声が検出されません。マイクを確認するか、別のマイクを選んでください。 | thread-and-compose (text) | `src/bb-0.51-04.json` |
| No audio detected. Try another mic. | 音声が検出されません。別のマイクを試してください。 | MicrophonePreferences (text) | `src/bb-0.51-04.json` |
| No audio was captured | 音声が録音されませんでした | thread-and-compose (text) | `src/bb-0.51-04.json` |
| No automations installed. | インストールされているオートメーションはありません。 | plugin automations (message) | `src/bb-0.51-11.json` |
| No automations match these filters. | これらのフィルターに一致するオートメーションはありません。 | plugin automations (message) | `src/bb-0.52-03.json` |
| No branches found. | ブランチが見つかりません。 | PluginBranchPicker, plugin environment-git-worktree, plugin environment-project-checkout +1 (text) | `src/bb-0.51-04.json` |
| No categories are available. | 利用可能なカテゴリはありません。 | ToolsView (text) | `src/bb-0.51-04.json` |
| No changed files detected. | 変更されたファイルは検出されませんでした。 | plugin git (message) | `src/bb-0.52-03.json` |
| No changed files match the current filters. | 現在のフィルターに一致する変更されたファイルはありません。 | plugin git (text) | `src/bb-0.52-03.json` |
| No changes | 変更なし | plugin git (collapseAllDisabledReason, text) | `src/bb-0.52-03.json` |
| No checks | チェックなし | plugin github-pr-status (text) | `src/bb-0.51-08.json` |
| No composer plugin is enabled. | 入力欄のプラグインが有効になっていません。 | index (text) | `src/bb-0.51-04.json` |
| No connections yet. | 接続はまだありません。 | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| No connections yet. Add an MCP server and every agent in bb can use its tools. | 接続はまだありません。MCP サーバーを追加すると、bb のすべてのエージェントがそのツールを使えます。 | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| No diff available. | 利用可能な差分はありません。 | TimelineFileDiffBlock (text) | `src/bb-0.51-04.json` |
| No diff to display. | 表示する差分はありません。 | plugin git (text) | `src/bb-0.52-03.json` |
| No due date | 期日なし | plugin tasks (text) | `src/bb-0.51-08.json` |
| No editor configured | エディターが設定されていません | ToolsView, plugin skills (disabledReason, text) | `src/bb-0.51-04.json` |
| No entries in this category. | このカテゴリにはエントリがありません。 | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| No environments match. | 一致する環境はありません。 | root-compose (text) | `src/bb-0.51-04.json` |
| No existing worktrees found. | 既存のワークツリーが見つかりません。 | plugin environment-git-worktree (text) | `src/bb-0.51-08.json` |
| No extension | 拡張子なし | plugin git (text) | `src/bb-0.52-03.json` |
| No file preview content provided. | ファイルプレビューの内容がありません。 | ThreadSecondaryPanel (text) | `src/bb-0.51-04.json` |
| No files | ファイルがありません | plugin monaco-editor (text) | `src/bb-0.51-08.json` |
| No files match filter | フィルターに一致するファイルはありません | plugin git (collapseAllDisabledReason) | `src/bb-0.52-03.json` |
| No files match search. | 検索に一致するファイルはありません。 | ThreadInfoEntries (message) | `src/bb-0.51-04.json` |
| No files match your search. | 検索に一致するファイルはありません。 | NewTabPage (message) | `src/bb-0.51-04.json` |
| No files of 10 MB or more in archived threads. | アーカイブ済みスレッドに10 MB以上のファイルはありません。 |  | `src/bb-0.52-templates.json` |
| No folder | フォルダーなし | plugin tasks (text) | `src/bb-0.51-08.json` |
| No folders yet — create one from the New project dialog. | まだフォルダーはありません。「新しいプロジェクト」ダイアログから作成してください。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| No git remote | Git リモートなし | ProjectDetailSettingsView, ProjectsSettingsSection (text) | `src/bb-0.51-04.json` |
| No git repository in this worktree. | このワークツリーには Git リポジトリがありません。 | plugin git (text) | `src/bb-0.52-03.json` |
| No GitHub repos tracked yet. Create a BB project whose checkout has a GitHub origin remote, or add repos via the extraRepos plugin setting. | まだ追跡している GitHub リポジトリはありません。作業コピーに GitHub の origin リモートがある BB プロジェクトを作成するか、プラグイン設定の extraRepos でリポジトリを追加してください。 | plugin github (message) | `src/bb-0.51-08.json` |
| No goal objective. | 目標が設定されていません。 | plugin provider-codex (text) | `src/bb-0.51-08.json` |
| No host | ホストなし | root-compose (text) | `src/bb-0.51-04.json` |
| No host connected | ホストが接続されていません | root-compose (text) | `src/bb-0.51-04.json` |
| No hosts available. | 利用できるホストがありません。 | plugin concurrency-limit, plugin keep-awake (text, description) | `src/bb-0.51-08.json` |
| No installed plugin left unused versions behind. | 未使用のバージョンが残っているインストール済みプラグインはありません。 | index (description) | `src/bb-0.51-04.json` |
| No installed plugins track updates. | アップデートを追跡しているインストール済みプラグインはありません。 | SettingsView (text) | `src/bb-0.51-04.json` |
| No issues in the tracked repos. | 追跡するリポジトリに Issue はありません。 |  | `src/bb-0.52-templates.json` |
| No issues match this filter. | このフィルターに一致する Issue はありません。 |  | `src/bb-0.52-templates.json` |
| No labels in repo | リポジトリにラベルがありません | plugin github (text) | `src/bb-0.51-08.json` |
| No labels in this project. | このプロジェクトにはラベルがありません。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| No labels yet. | まだラベルはありません。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| No local app can open directories. | ディレクトリを開けるローカルアプリがありません。 | SettingsView, plugin-frontend (emptyDescription, text) | `src/bb-0.51-04.json` |
| No local app can open files. | ファイルを開けるローカルアプリがありません。 | SettingsView, plugin-frontend (emptyDescription, text) | `src/bb-0.51-04.json` |
| No local branches found. | ローカルブランチが見つかりません。 | plugin environment-project-checkout (text) | `src/bb-0.51-08.json` |
| No local changes. | ローカルの変更はありません。 | plugin git (text) | `src/bb-0.52-03.json` |
| No longer a git project folder on this machine; untick it to stop making a worktree of it | このマシンでは Git プロジェクトのフォルダーではなくなりました。ワークツリーを作らないようにするにはチェックを外してください | plugin environment-git-worktree (error) | `src/bb-0.51-08.json` |
| No machine | マシンなし | plugin thread-list (label) | `src/bb-0.51-08.json` |
| No machine has a token yet. | まだトークンを持っているマシンはありません。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| No machine is online. Start one to choose a project folder. | オンラインのマシンがありません。プロジェクトのフォルダーを選ぶには、マシンを起動してください。 | ProjectPathDialog (text) | `src/bb-0.51-04.json` |
| No machine — contains a thread open in split | マシンなし — 分割で開いているスレッドがあります |  | `src/bb-0.52-templates.json` |
| No machines | マシンがありません | TerminalHostSelector (value) | `src/bb-0.51-04.json` |
| No machines are enrolled. | 登録されているマシンはありません。 |  | `core.json` |
| No machines are paired yet. | まだペアリングされているマシンはありません。 | ProjectDetailSettingsView (text) | `src/bb-0.51-04.json` |
| No machines available. | 利用可能なマシンはありません。 | SettingsView (message) | `src/bb-0.51-04.json` |
| No machines connected yet | まだマシンが接続されていません | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| No machines found | マシンが見つかりません | root-compose (text) | `src/bb-0.51-04.json` |
| No machines yet. | まだマシンはありません。 | SettingsView (text) | `src/bb-0.51-04.json` |
| No matching commands | 一致するコマンドはありません | CommandPaletteBody (text) | `src/bb-0.51-04.json` |
| No matching encryption key was found in your Keychain. Open and sign in to the source browser, then try again. Browsers with custom key names may need additional support. | キーチェーンに一致する暗号化キーが見つかりませんでした。取り込み元のブラウザーを開いてサインインしてから、もう一度お試しください。独自のキー名を使うブラウザーには、追加の対応が必要な場合があります。 | plugin-frontend (keychainItemMissing) | `src/bb-0.51-04.json` |
| No matching mentions | 一致するメンション候補はありません | plugin composer (text) | `src/bb-0.51-08.json` |
| No matching options. | 一致するオプションはありません。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| No matching projects. | 一致するプロジェクトはありません。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| No matching thread in this BB | この BB に一致するスレッドはありません | plugin storage-retention (description) | `src/bb-0.51-08.json` |
| No matching threads | 一致するスレッドはありません | ThreadSearchPaletteMode (text) | `src/bb-0.51-04.json` |
| No matching threads. | 一致するスレッドはありません。 | ThreadInfoEntries (text) | `src/bb-0.51-04.json` |
| No matching worktrees found. | 一致するワークツリーが見つかりません。 | plugin environment-git-worktree (text) | `src/bb-0.51-08.json` |
| No memories stored yet. | まだメモリは保存されていません。 | plugin memory (text) | `src/bb-0.51-08.json` |
| No microphone was found | マイクが見つかりませんでした | thread-and-compose (text) | `src/bb-0.51-04.json` |
| No microphones are available. Connect a microphone or check microphone access. | 利用できるマイクがありません。マイクを接続するか、マイクへのアクセスを確認してください。 | thread-and-compose (text) | `src/bb-0.51-04.json` |
| No microphones found | マイクが見つかりません | thread-and-compose (text) | `src/bb-0.51-04.json` |
| No model is configured | モデルが設定されていません |  | `src/bb-0.52-notices.json` |
| No models available | 利用できるモデルがありません | ModelReasoningMenu, thread-and-compose (text) | `src/bb-0.51-04.json` |
| No models match your search | 検索に一致するモデルはありません | ModelReasoningMenu (text) | `src/bb-0.51-04.json` |
| No navigation plugin is enabled. | ナビゲーションプラグインが有効になっていません。 | index (text) | `src/bb-0.51-04.json` |
| No notifications yet. | まだ通知はありません。 | NotificationCenterPanel (text) | `src/bb-0.51-04.json` |
| No one assigned | 担当者なし | plugin github (text) | `src/bb-0.51-08.json` |
| No online machines | オンラインのマシンがありません | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| No open pull requests in the tracked repos. | 追跡するリポジトリにオープンなプルリクエストはありません。 |  | `src/bb-0.52-templates.json` |
| No open pull requests in this project's repos. | このプロジェクトのリポジトリにオープンなプルリクエストはありません。 |  | `src/bb-0.52-templates.json` |
| No other devices are signed in. | サインイン済みの他のデバイスはありません。 | SettingsView (text) | `src/bb-0.52-01.json` |
| no output — silent gate, nothing surfaced | 出力なし — サイレントゲートのため、何も表示されていません | plugin automations (text) | `src/bb-0.52-03.json` |
| No plugins match these category filters. | これらのカテゴリフィルターに一致するプラグインはありません。 | ToolsView (message) | `src/bb-0.51-04.json` |
| No plugins match these filters. | これらのフィルターに一致するプラグインはありません。 | ToolsView (message) | `src/bb-0.51-04.json` |
| No plugins match this search. | この検索に一致するプラグインはありません。 | ToolsView (message) | `src/bb-0.51-04.json` |
| No prefix | プレフィックスなし | SettingsView (placeholder) | `src/bb-0.51-04.json` |
| No presets yet. | まだプリセットはありません。 | plugin tasks (text) | `src/bb-0.51-08.json` |
| No preview available for this image. | この画像のプレビューはありません。 | TimelineFileDiffBlock, plugin git (text) | `src/bb-0.51-04.json` |
| No prior agent reply to notify | 通知できるエージェントの返信がありません | plugin tasks (text) | `src/bb-0.51-08.json` |
| No priority | 優先度なし | plugin tasks (none) | `src/bb-0.51-08.json` |
| No project | プロジェクトなし | root-compose (text) | `src/bb-0.51-04.json` |
| No projects found | プロジェクトが見つかりません | root-compose (text) | `src/bb-0.51-04.json` |
| No projects with sources or managed worktrees on this machine. | このマシンには、ソースまたは管理対象のワークツリーを持つプロジェクトがありません。 | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| No projects yet | まだプロジェクトはありません | plugin tasks (title) | `src/bb-0.51-08.json` |
| No projects yet. | まだプロジェクトはありません。 | plugin environment-git-worktree, plugin mcp-gateway (text) | `src/bb-0.51-08.json` |
| No projects yet. Add a project to start running threads in a repository. | まだプロジェクトはありません。プロジェクトを追加すると、リポジトリでスレッドを実行できます。 | ProjectsSettingsSection (text) | `src/bb-0.51-04.json` |
| No prompt text. | プロンプトのテキストがありません。 | thread-detail (text) | `src/bb-0.51-04.json` |
| No prompts found | プロンプトが見つかりません | plugin prompt-library (text) | `src/bb-0.51-08.json` |
| No providers available. Install a provider plugin in Settings → Plugins. | 利用できるプロバイダーがありません。「設定 → プラグイン」でプロバイダーのプラグインをインストールしてください。 | SettingsView (text) | `src/bb-0.51-04.json` |
| No providers report usage limits on this machine. | このマシンで使用量の上限を報告しているプロバイダーはありません。 | plugin provider-usage (text) | `src/bb-0.51-08.json` |
| No pull request is linked to this thread yet — pick one: | このスレッドにはまだプルリクエストが関連付けられていません。1つ選んでください： | plugin github (text) | `src/bb-0.51-08.json` |
| No pull requests in the tracked repos. | 追跡するリポジトリにプルリクエストはありません。 |  | `src/bb-0.52-templates.json` |
| No pull requests match this filter. | このフィルターに一致するプルリクエストはありません。 |  | `src/bb-0.52-templates.json` |
| No renderable diff for this file. | このファイルには表示できる差分がありません。 | plugin git (text) | `src/bb-0.52-03.json` |
| No results | 結果がありません | ThreadTerminalView (text) | `src/bb-0.51-04.json` |
| No results match your search. | 検索に一致する結果はありません。 | NewTabPage (text) | `src/bb-0.51-04.json` |
| No reviewers | レビュアーなし | plugin github (text) | `src/bb-0.51-08.json` |
| No route is ready yet. Set one up in | *kept in English on purpose* | AddMachineDialog (text) | `src/bb-0.52-link-tails.json` |
| No route is ready yet. Set one up in | まだ利用可能なルートがありません。次の場所で設定してください：<br>*only next to "Settings → Machines"* | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) | `context.json` |
| No runs yet. | まだ実行履歴はありません。 | plugin automations (text) | `src/bb-0.52-03.json` |
| No sandbox and no approvals — the agent can run anything on your machine. | サンドボックスも承認もありません — エージェントはマシン上で何でも実行できます。 | thread-and-compose (description) | `src/bb-0.51-04.json` |
| No searchable source | 検索できるソースがありません | NewTabPage (text) | `src/bb-0.51-04.json` |
| No searchable source is available. | 検索可能なソースがありません。 | NewTabPage (message) | `src/bb-0.51-04.json` |
| No server definitions found. | サーバー定義が見つかりませんでした。 | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| No settings found | 設定が見つかりません | SettingsSidebar (text) | `src/bb-0.51-04.json` |
| No shortcuts match “ | 一致するショートカットはありません：“ | SettingsView (text) | `src/bb-0.51-04.json` |
| No skills in your library. | ライブラリにスキルがありません。 | plugin skills (message) | `src/bb-0.51-04.json` |
| No skills match these filters. | これらのフィルターに一致するスキルはありません。 | plugin skills (message) | `src/bb-0.51-04.json` |
| No skills.sh resources available. | skills.sh のリソースがありません。 | plugin skills (message) | `src/bb-0.51-04.json` |
| No supported browsers were found on this machine. | このマシンには対応しているブラウザーが見つかりませんでした。 | SettingsView (text) | `src/bb-0.51-04.json` |
| No tasks match these filters | これらのフィルターに一致するタスクはありません | plugin tasks (title) | `src/bb-0.51-08.json` |
| No tasks yet | まだタスクはありません | plugin tasks (title) | `src/bb-0.51-08.json` |
| No terminals | ターミナルがありません | thread-and-compose (terminalBodyMessage) | `src/bb-0.51-04.json` |
| No thread details available. | スレッドの詳細はありません。 | index (text) | `src/bb-0.51-04.json` |
| No thread files found in the last scan. | 前回のスキャンではスレッドのファイルは見つかりませんでした。 | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| No thread list plugin is enabled. | スレッド一覧のプラグインが有効になっていません。 | index (text) | `src/bb-0.51-04.json` |
| No thread received the message. | メッセージを受け取ったスレッドはありません。 | plugin bulk-reply (hint) | `src/bb-0.52-02.json` |
| No threads | スレッドがありません | ThreadSearchPaletteMode, plugin thread-list (text) | `src/bb-0.51-04.json` |
| No threads have run here yet. The first thread's options become the defaults. | ここではまだスレッドが実行されていません。最初のスレッドのオプションがデフォルトになります。 | ProjectDetailSettingsView (text) | `src/bb-0.51-04.json` |
| No usage limits observed yet. | まだ使用量の上限は確認されていません。 | plugin account-pool (text) | `src/bb-0.52-03.json` |
| No usage limits reported for this plan. | このプランでは使用量の上限が報告されていません。 | plugin provider-usage (noLimits) | `src/bb-0.51-08.json` |
| No usage sources available. | 利用できる使用量のソースがありません。 | plugin provider-usage (noSources) | `src/bb-0.51-08.json` |
| No workflow runs were found for this thread. | このスレッドのワークフローの実行は見つかりませんでした。 | plugin workflows (text) | `src/bb-0.51-08.json` |
| Nobody until switched on | オンにするまで誰も使えない | plugin mcp-gateway (label) | `src/bb-0.52-02.json` |
| None | なし | MachineSettingsView, ThreadInfoEntries, plugin mcp-gateway +3 (text, label, none +1) | `src/bb-0.51-04.json` |
| none active | アクティブなものはありません | plugin tasks (text) | `src/bb-0.51-09.json` |
| None detected | 検出されませんでした | ProjectDetailSettingsView (text) | `src/bb-0.51-04.json` |
| None installed | インストールなし | MachineSettingsView (text) | `src/bb-0.51-04.json` |
| None yet | まだありません | plugin github (text) | `src/bb-0.51-08.json` |
| None, or a sign-in if the server asks for one | なし（サーバーが求めた場合はサインイン） | plugin mcp-gateway (cardRow.value) | `src/bb-0.52-mcp-cards.json` |
| not accepting | *kept in English on purpose* | plugin account-pool (text) | `src/bb-0.52-03.json` |
| Not available | 利用不可 | ProjectsSettingsSection (text) | `src/bb-0.51-04.json` |
| Not available on this server. | このサーバーでは利用できません。 | OnboardingFirstRun (text) | `src/bb-0.51-04.json` |
| Not chosen | 未選択 | PluginChoiceSettings (title) | `src/bb-0.51-04.json` |
| Not claimed yet | まだ申請されていません | plugin bb-account (text) | `src/bb-0.51-08.json` |
| Not created | 未作成 | ThreadInfoEntries (text) | `src/bb-0.51-04.json` |
| Not delivered | 未配信 | thread-detail (text) | `src/bb-0.52-01.json` |
| Not found | 見つかりません | thread-detail (text) | `src/bb-0.51-04.json` |
| Not found on this machine. | このマシンには見つかりません。 | ProjectDetailSettingsView (text) | `src/bb-0.51-04.json` |
| Not found on this machine. Pick another machine above. | このマシンには見つかりません。上で別のマシンを選んでください。 |  | `core.json` |
| Not installed | 未インストール | SettingsView, update-state (label, missing, text) | `src/bb-0.51-04.json` |
| Not installed on this machine. | このマシンにはインストールされていません。 | plugin-frontend, plugin provider-usage (text, notInstalled) | `src/bb-0.51-04.json` |
| Not linked | 未関連付け | plugin tasks (noneLabel, text) | `src/bb-0.51-08.json` |
| Not now | 後で | ToolsView, plugin mcp-gateway (text) | `src/bb-0.51-04.json` |
| not resolved | 未解決 | ToolsView (label) | `src/bb-0.51-07.json` |
| not running | 停止中 | ToolsView (text) | `src/bb-0.51-07.json` |
| not scanned | 未スキャン |  | `src/bb-0.52-templates.json` |
| Not scheduled | スケジュールなし | plugin automations (text) | `src/bb-0.52-03.json` |
| Not sent · a newer message was sent after it | 未送信 · この後に新しいメッセージが送信されました | thread-detail (text) | `src/bb-0.51-04.json` |
| Not set up | 未設定 | plugin tailscale (title) | `src/bb-0.51-08.json` |
| Not set up for this project | このプロジェクト用に設定されていません | root-compose (text) | `src/bb-0.51-04.json` |
| Not set up on any machine | どのマシンにも設定されていません | ProjectsSettingsSection (text) | `src/bb-0.51-04.json` |
| Not set up on this machine | このマシンには設定されていません | ProjectDetailSettingsView (text) | `src/bb-0.51-04.json` |
| not shown | 非表示 | plugin provider-codex (text) | `src/bb-0.51-09.json` |
| Not signed in | サインインしていません | plugin bb-harness, plugin mcp-gateway, thread-and-compose (description, text) | `src/bb-0.51-04.json` |
| Not signed in to any model provider yet, so bb harness has no model to use. Sign in to one below. | まだどのモデルプロバイダーにもサインインしていないため、bb harness が使えるモデルがありません。下のいずれかにサインインしてください。 | plugin bb-harness (text) | `src/bb-0.52-03.json` |
| Not started | 未開始 | plugin workflows (text) | `src/bb-0.51-08.json` |
| not started | 未開始 |  | `src/bb-0.52-templates.json` |
| Not tested | 未テスト | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Not used in | 未使用期間： | plugin storage-retention (aria-label, text) | `src/bb-0.51-08.json` |
| Notes | メモ | plugin docs (aria-label) | `src/bb-0.51-08.json` |
| Notes sidebar actions | メモのサイドバーの操作 | plugin docs (aria-label) | `src/bb-0.51-08.json` |
| Nothing bb ships is ready right now. | bb に同梱のサービスはどれも現在利用できません。 | SettingsView (description) | `src/bb-0.51-04.json` |
| Nothing in cold storage yet. Threads moved by the cold storage policy or bb storage cold-store show up here. | コールドストレージにはまだ何もありません。コールドストレージのポリシーや bb storage cold-store で移されたスレッドがここに表示されます。 | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| Nothing is ready, so bb falls back. | 利用できるサービスがないため、bb は代替手段を使います。 | SettingsView (text) | `src/bb-0.51-04.json` |
| Nothing moved yet | まだ何も移動されていません | plugin storage-retention (text) | `src/bb-0.51-08.json` |
| Nothing needs attention before the move. | 移行前に対応が必要な項目はありません。 | MachineRenameDialog (text) | `src/bb-0.51-04.json` |
| Nothing printed yet | まだ出力はありません | thread-detail (text) | `src/bb-0.52-01.json` |
| Nothing to reuse yet. | まだ再利用できるものはありません。 | root-compose (text) | `src/bb-0.51-04.json` |
| Nothing to save | 保存するものがありません | plugin drafts (text) | `src/bb-0.51-08.json` |
| Nothing to schedule | 予約するものがありません | plugin scheduled-send (text) | `src/bb-0.51-08.json` |
| Nothing to show yet | まだ表示するものはありません | thread-detail (text) | `src/bb-0.51-04.json` |
| Nothing to update for 1 plugin. | 1個のプラグインには更新がありません。 | SettingsView (text) | `src/bb-0.51-04.json` |
| Notifications | 通知 | NotificationCenterPanel, marketplace, plugin-frontend +2 (aria-label, text, displayName +3) | `src/bb-0.51-04.json` |
| Notifications allowed. Your system notification settings also apply. | 通知が許可されました。システムの通知設定も適用されます。 | plugin push-notifications (text) | `src/bb-0.51-08.json` |
| Notifications are blocked. Allow them in your browser or system notification settings, then return here. | 通知がブロックされています。ブラウザーまたはシステムの通知設定で許可してから、ここに戻ってください。 | plugin push-notifications (text) | `src/bb-0.51-08.json` |
| Notifications for threads that need attention on mobile, web, and desktop | モバイル、Web、デスクトップで、対応が必要なスレッドを通知します | marketplace, plugin push-notifications (description, manifest.description) | `src/bb-0.51-08.json` |
| Notifications unavailable | 通知を利用できません | plugin push-notifications (detail) | `src/bb-0.51-08.json` |
| notified the last responding agent | 最後に応答したエージェントに通知しました | plugin tasks (text) | `src/bb-0.51-09.json` |
| Notify parent | 親スレッドに通知 | ThreadInfoEntries, index (label, title) | `src/bb-0.51-04.json` |
| Notify the device you're using first | 使用中のデバイスに優先して通知 | plugin push-notifications (label) | `src/bb-0.51-10.json` |
| npm package | npm パッケージ | ToolsView (label) | `src/bb-0.51-07.json` |
| Off | オフ | SettingsView, ThreadInfoEntries, index +7 (badge, text, label +3) | `src/bb-0.51-04.json` |
| Off until I turn it on | 自分でオンにするまでオフ | plugin mcp-gateway (title) | `src/bb-0.52-01.json` |
| Off until it is switched on for a project or thread. | プロジェクトかスレッドでオンにするまでオフです。 | plugin mcp-gateway (cardRow.detail) | `src/bb-0.52-mcp-cards.json` |
| Off until turned on | オンにするまでオフ | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| Off until turned on for a project or thread (\`bb mcp-gateway access\`) | プロジェクトまたはスレッドでオンにするまでオフ（\`bb mcp-gateway access\`） | plugin mcp-gateway (description) | `src/bb-0.52-02.json` |
| Off: anyone who can reach bb gets full access. | オフ：bb にアクセスできる人は誰でもフルアクセスを得ます。 | SettingsView (text) | `src/bb-0.52-01.json` |
| Offer a connection's tools to agents again | 接続のツールを再びエージェントに提供 | plugin mcp-gateway (summary) | `src/bb-0.52-02.json` |
| Official | 公式 | SettingsView (text) | `src/bb-0.51-04.json` |
| Offline | オフライン | ProjectDetailSettingsView, ProjectPathDialog, SettingsView +8 (text, disabledReason, label +1) | `src/bb-0.51-04.json` |
| offline | オフライン |  | `src/bb-0.52-04.json` |
| Offline · last seen just now | オフライン · 最終オンライン：たった今 |  | `src/bb-0.52-templates.json` |
| Old | 旧 | TimelineFileDiffBlock, plugin git (caption) | `src/bb-0.51-04.json` |
| Old server copy | 古いサーバーのコピー | MachineSettingsView (title) | `src/bb-0.51-04.json` |
| Oldest first | 古い順 | ToolsView (asc) | `src/bb-0.51-04.json` |
| On | オン | plugin mcp-gateway, thread-and-compose, thread-detail +1 (cardRow.value, text, label +1) | `src/bb-0.51-04.json` |
| On the other machine, run: | もう一方のマシンで次を実行してください： | AddMachineDialog (text) | `src/bb-0.51-04.json` |
| On this page | このページの内容 | plugin theme-preview (text) | `core.json` |
| One file's patch per key. Build keys with the contract's gitPatchKey from a files entry's path and revision. | キーごとに1ファイルのパッチ。キーは、files エントリのパスとリビジョンから契約の gitPatchKey で作成します。 | plugin git, thread-detail (experimental\_description) | `src/bb-0.51-04.json` |
| One message, sent to each thread as a follow-up. | 1つのメッセージを、フォローアップとして各スレッドに送信します。 | plugin bulk-reply (text) | `src/bb-0.52-01.json` |
| One page | 1ページ |  | `src/bb-0.51-11.json` |
| One preset becomes the default; several add a picker to the composer. With none, new sandboxes reserve 1 CPU and 2 GiB. | 1つのプリセットがデフォルトになり、複数あると入力欄に選択肢が追加されます。プリセットがない場合、新しいサンドボックスは CPU 1個と 2 GiB を確保します。 | plugin environment-modal-sandbox (text) | `src/bb-0.51-08.json` |
| One project only | 1つのプロジェクトのみ | plugin mcp-gateway (text) | `src/bb-0.52-01.json` |
| One project only · off until turned on | 1つのプロジェクトのみ · オンにするまでオフ |  | `src/bb-0.52-templates.json` |
| One time | 1回のみ | plugin automations (text) | `src/bb-0.52-03.json` |
| One value cannot be represented safely in a dotenv assignment. | 値の1つを dotenv の代入として安全に表現できません。 | plugin secrets (text) | `src/bb-0.51-08.json` |
| Online | オンライン | plugin-frontend, plugin storage-retention (text) | `src/bb-0.51-04.json` |
| Online machines | オンラインのマシン | plugin storage-retention (description) | `src/bb-0.51-08.json` |
| Only a plugin can ask the Account Pooler for a route. | Account Pooler にルートを要求できるのはプラグインだけです。 | plugin account-pool (message) | `src/bb-0.52-02.json` |
| Only available in the BB desktop app. | BB デスクトップアプリでのみ利用できます。 |  | `src/bb-0.51-04.json` |
| Only available in the bb desktop app. | bb デスクトップアプリでのみ利用できます。 | SettingsView (text) | `src/bb-0.52-01.json` |

[Index](README.md) · [← Page 2](strings-02.md) · [Page 4 →](strings-04.md)
