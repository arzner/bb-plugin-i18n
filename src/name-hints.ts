/**
 * Name hints: the hints (`aria-label`, a tooltip) around a name that one
 * place of bb shows, such as a row's or a page's. The link over a thread's
 * row in the sidebar reads "Open <title>"; the header of a project's or a
 * machine's group has "New thread in <name>" and "<name> actions"; a
 * machine's row in Settings → Machines has "Open <name>" and "<name>
 * actions"; a plugin's page has "<plugin> actions" and "Disable <plugin>".
 * They are templates of
 * `dict/<lang>/patterns.json` with a `place` field:
 *
 *   { "en": "Open {name}", "ru": "Открыть тред «{name}»", "place": "thread" }
 *
 * Unlike an ordinary template, such an entry never matches a label by its
 * shape. The translator knows the name the place shows (the thread's
 * title, the group's or the machine's name): an entry of the place holds
 * when its English with that name in place of `{name}` is the whole hint,
 * character for character, as bb builds it (`Open ${title}`); `{name}`
 * becomes the name as the place shows it, line breaks and all. So a name
 * that reads like a key ("settings") or holds the words of another template
 * ("Notes section actions", "… (unsubmitted draft)") stays the name, and a
 * bare "{name} actions" never reaches an "… actions" label anywhere else: a
 * hint that does not hold the place's name, or a place that is not one of
 * these, gets nothing from these entries.
 *
 * The places (`NAME_PLACES`; the translator finds them in bb's markup):
 *
 * - `thread`: the link over a thread's row in the sidebar; `{name}` is the
 *   thread's title as the row shows it. Also (#375, part 3) a recent
 *   thread's link on a phone's home screen ("Open <title> — <status>"),
 *   its title the link's text, bb's own status by its exact entry in the
 *   `{label}`, a plugin's as written.
 * - `group`: the header of a sidebar group a person named, a project's or a
 *   machine's, the tooltip of its new-thread button, and the sheet of a
 *   project's or a machine's group's actions on a touch screen; `{name}` is
 *   the group's name. A section's hints say "section" and have ordinary
 *   templates; bb's own groups have exact keys.
 * - `machine`: a machine's row in Settings → Machines and the header of the
 *   machine's settings page.
 * - `machine-token`: the Rotate button of a machine's row in the Account
 *   Pooler's "Machine tokens" list ("Rotate the token for <machine>",
 *   #320); `{name}` is the machine's name (else its id) in the row's title.
 * - `project`: a project's row in Settings → Projects, the handle that
 *   reorders it, and the header of the project's settings page.
 * - `folder`: a folder's row on a project's settings page; `{name}` is the
 *   folder's path.
 * - `checkout`: the menu of a machine's checkout on a project's settings
 *   page ("<machine> checkout actions"); `{name}` is the machine's name.
 * - `plugin`: the header of a plugin's page, its card in the plugin catalog
 *   (the button over it, its switch, its install button and that button's
 *   tooltip, also among the installed plugins), its row among the plugins
 *   its author made, and its row in the banner of plugins that are not
 *   running; `{name}` is the plugin's name as the page shows it: a built-in
 *   plugin's in the language's words, a third-party plugin's as its author
 *   wrote it (plugin-names.ts). A switch bb words with the plugin's id (an
 *   installed plugin's card, the header of its settings: "Enable
 *   account-pool", #246) holds the id, and `{name}` becomes the name as the
 *   card or the heading shows it; the first-run guide's plugin cards
 *   ("Turn on <plugin>") are the place's too.
 * - `terminal`: the machine a terminal starts on (bb's TerminalHostSelector:
 *   a new tab's "Start terminal", a file preview's header), the `title` of
 *   its value or of its menu's button; `{name}` is the machine's name.
 * - `warm-worktrees`: a project's warm worktrees in Settings → Plugins →
 *   Worktree, the hints of its count menu, of a machine's count menu and of
 *   a folder's checkbox. Its hints hold up to three names, in the order bb
 *   writes them: `{name}` the project, then `{name2}` the machine
 *   ("<project> warm worktrees on <machine>"), and the folder last
 *   ("<project> warm worktrees: worktree of <folder>", `{name2}`; with a
 *   machine, `{name3}`).
 * - `usage-machine`: the sidebar's usage panel, the `aria-label` of its
 *   machine picker's button ("Usage machine: <name>") and of its tab panel
 *   ("<machine> usage for all accounts", "<machine> <provider> usage");
 *   `{name}` is the machine or the usage source the picker shows, `{name2}`
 *   the provider, what the hint holds between the machine's name and
 *   " usage". Also the notices of the usage panel and Settings → Usage
 *   about a machine's state ("<machine> is offline. Showing last update."),
 *   the machine's name read from the notice itself, which only bb writes. The two names stand
 *   side by side with a space between them: the page gives the first, so
 *   the hint is never split (`ADJACENT_NAMES`).
 * - `account`: an account's row in the Account Pooler, and the titles of
 *   its dialogs that name it ("Remove <label>?", "Sign in again to
 *   <label>"); `{name}` is the account's label.
 * - `connection`: an MCP connection's row (MCP gateway).
 * - `skill`: the menu in the header of a skill's page, and a skill's card in
 *   the skills registry (the button over it, the button that forks the
 *   skill and its tooltip). Also (#245) a skill's badge in its library row
 *   and its page's header ("<skill> is shared by <providers>", "<skill> is
 *   included with <plugin> plugin, read by <providers>"): `{name}` the
 *   skill, `{name2}` bb's words for the plugin it comes with, `{label}` the
 *   providers, the last two read from the hint after the skill's name and
 *   kept as written; the registry card's byline ("by <source>"), its
 *   placeholder while bb forks it ("Loading <skill>") and the note of a
 *   file that did not load ("Failed to load <path>."), each name read from
 *   the text bb writes there only.
 * - `automation`: an automation's row (its switch and its menu) and the
 *   menu in the header of its page.
 * - `csv`: the table of a CSV file's preview, its `aria-label` ("<file>
 *   CSV preview"); `{name}` is the file's name, read from the hint itself,
 *   which bb builds as `${name} CSV preview` and nothing else around a CSV
 *   table: what matters is that the entry holds there only, never on a
 *   hint elsewhere that ends the same way ("Project: Sales CSV preview"),
 *   and that no other template reads the table's hint ("Open workspace in
 *   {name}" on a file "Open workspace in Rome.csv").
 * - `marketplace`: a plugin marketplace's row in Settings → Plugin
 *   marketplaces, its switch and its buttons ("Enable <marketplace>",
 *   "Refresh <marketplace>", "Remove <marketplace>"), and the titles of the
 *   toast after one is added ("Added <marketplace>") and of the dialog that
 *   removes one ("Remove <marketplace>?", #246), each told by bb's
 *   description; `{name}` is the marketplace's display name, as its
 *   manifest gives it.
 * - `sortable`: the handle of a row in a list sorted by dragging ("Reorder
 *   <label>"): the sidebar's and the footer's customize lists, the new tab
 *   page's actions, Settings → Sidebar footer, the providers, and the
 *   project Personal; and the row's controls that name the same label
 *   ("Show <label> in sidebar", "Show <label> in footer", "Add <label> to
 *   footer", "Remove <label> from footer", #243); `{name}` is the row's
 *   label as the row shows it, bb's own in the language's words, a name a
 *   person gave as written. A project's handle and an account's are their
 *   places'.
 * - `provider-notice`: the compose area's notice for the chosen provider
 *   when its CLI is missing or too old (#294): the notice's title and the `aria-label` of
 *   the section around it ("<provider> not installed", "<provider> update
 *   required") and its button, there when bb has an install action ("Install <provider>", "Update <provider>");
 *   `{name}` is the provider's display name, read from the title, which
 *   the notice's description repeats ("Install <provider> before starting
 *   a thread.").
 * - `panel-tab`: the close button of a tab in a thread's panel (#353,
 *   bb 0.52 tab-pill, `[data-tab-pill-close]`, "Close <label>"), and the
 *   tab's context menu (#359, ThreadSecondaryPanel `vt`, "<label> tab
 *   actions", the menu a portal of its own, the tab the one whose trigger
 *   it opened from); `{name}` is the tab's label, shown as the tab shows
 *   it: bb's own tab ("Terminal") in the language's words, a file's name as
 *   written. A file named like another template's end ("README (empty)",
 *   "disconnected"), like a label ("search") or like a template's start
 *   ("Open workspace in QA") stays the tab's name.
 * - `queued-sender`: the sender of a queued message (#353, bb 0.52
 *   QueuedMessagesList, `[data-queued-message-sender]`, its `title` "From
 *   <sender>"); `{name}` is the thread that sent it, as its mention shows
 *   it, or bb's own "Agent" in the language's words.
 * - `answer-field`: the answer field of an agent's question (#353, bb 0.52
 *   thread-detail, the question card's `textarea`, "<short label>
 *   answer"); `{name}` is the question's short label, the agent's, as
 *   written. bb's own "Question 2" there keeps its template ("Question {n}
 *   answer").
 * - `card`: the button that folds a card's body (#353, bb 0.52
 *   plugin-frontend `m3`, the last button of a `section[role="region"]`
 *   whose toggle names it, "Collapse <title>"); `{name}` is the card's
 *   title as its toggle shows it. bb's own cards fold with their title
 *   lowercased ("Collapse background commands"), which is no such reading:
 *   they keep their exact entries.

 * - `host-notice`: the notice at the end of a thread's timeline while its
 *   machine is disconnected (#353, bb 0.52 thread-detail `m$`, a text, not
 *   a hint: "<machine> disconnected"); `{name}` is the machine's name, read
 *   from the notice itself, which only bb writes. bb's own "Host
 *   disconnected" for a thread without a machine keeps its exact entry.
 * - `menu-item`: the label of a menu's item or of a palette's option that
 *   names an app, a viewer or a server (#353, a text: "Open in <app>" in a
 *   file's open menu, "Open with <viewer>", the command palette's "Switch
 *   to <server>"); `{name}` is read from the label itself. Only an item's
 *   whole label is read; one an exact entry knows keeps it ("Open with
 *   built-in preview"), and the same words anywhere else (an agent's
 *   description of a command, "Switch to the main branch") are no such
 *   label.
 * - `tool-row`: the label a provider builds from a tool's name in the
 *   tool's row of a thread's timeline (#358, bb 0.52 thread-detail `Bf`, a
 *   text: "Running <tool>", "Ran <tool>"; bb harness's "Reading on
 *   <machine>", "Read on <machine>" before the path it read, #273), and the
 *   row's `title` where it is that label alone; `{name}` is the tool's name
 *   (the machine's in bb harness's label), read from the label
 *   itself. Only the row's first piece is read, and only where it is a
 *   tool's: before the provider's title of the call, or alone in a row
 *   whose icon is the glyph bb's providers give such a tool. The same
 *   running label titles the approval card of the tool's call when the
 *   provider gives no reason (#379, `Cm`: its `h3`, text and `title`), and
 *   the prompt beside that card in a parent's panel of its child (`Fm`):
 *   there it is read where it names the tool the card's ask names; and
 *   the same prompt beside the child's title without its card once that
 *   card showed it so (#384, `mY`: the child threads card's list and its
 *   folded toggle). A command's description in the same markup ("Running tests"), a Codex
 *   agent's reasoning heading, a provider's reason and the same words
 *   anywhere else are no such label.
 * - `notice-row`: the title of a warning's or an error's row in a thread's
 *   timeline (#380, bb 0.52 thread-detail `Ap`; the server's
 *   `parseOperationMessage` and `buildTimelineErrorDisplay`): one of bb's
 *   sentences, or a provider plugin's, around a provider's values ("Model
 *   fallback: <model> → <model>", "<tool> was denied automatically",
 *   Codex's "Reconnecting... 2/5", the host daemon's "Provider "<id>"
 *   exited unexpectedly with code 1", ACP's "Skipped MCP server "<name>"
 *   from <file>: …"), and the row's `title`, the message with bb's status
 *   after it; also the title of a diagnostic row ("Unhandled <provider>
 *   event", #385) and the body of an error's row, its detail whole (#385);
 *   the body of a warning's and an operation's row by entries that read
 *   only there (#394, `WARNING_BODY_NOTICES`, `OPERATION_BODY_NOTICES`).
 *   The names are read from the message itself (`TEXT_NAMES`): an entry
 *   holds only where its words split the message one way, and a
 *   reconnect's only around digits. No other template reads such a row:
 *   what else it shows is the provider's own message.
 * - `queued-notice`: a system notice's text in a queued message's row
 *   (#389, bb 0.52 QueuedMessagesList `Mt`, thread-detail `zL`) and its
 *   cell's `title`: "<thread> finished", "<thread> assigned to you",
 *   "Delivered <tool> result", "Continued in <path>"; `{name}` is the
 *   thread's title, the tool's name or the path, read from the text by the
 *   kind the notice's icon tells (queued-status.ts `queuedNotice`), so a
 *   thread titled "Build failed" that finished is "Build failed".
 * - `queued-wait`: bb's words in a queued message's wait (#390, `Pt`, in
 *   its row and above the queue): the countdown after a scheduled send
 *   ("in 5m", `{name}` the number) and the parts of a retry's status
 *   ("held by <plugin> · <reason>", "retrying at <time>", "resuming at
 *   Tomorrow <time>", "attempt <n>"), each read from the status by bb's
 *   shape (queued-status.ts `readRetryStatus`, a hold only after bb
 *   restarted); the failed turn's reason before them stays as written,
 *   and so do the plugin's name and its reason (`{name}`, `{name2}`) and
 *   the time.
 * - `pull-request-label`: GitHub PR Status's labels that join a pull
 *   request's number, title or branches with bb's words of its state by
 *   ", " or line breaks (#404, bb 0.52 `Gs`, `Ss`, `Ds`, `Ce`), read piece by
 *   piece by pull-request-labels.ts: the heads "Pull request #{name},
 *   {label}" and "Pull request {name}: {label}" (`{name}` the number,
 *   `{label}` the states in the language's words), a row's "Worktree
 *   {name}", and the status icon's lowercased "conflicts with {name}" and
 *   "behind {name}" (the base branch as written); the names read from the
 *   label itself (`TEXT_NAMES`).
 * - `update-action`: the actions of Settings → Updates around names,
 *   after bb's state and " · " in an action button's hint (#437, bb 0.52
 *   SettingsView `Fo`, read piece by piece by update-hints.ts): a
 *   machine's ("Retry {name} on {name2}", a provider's CLI on it; "Retry
 *   on {name} now", "Check {name}'s CLIs again", "Retry failed updates on
 *   {name}") and a plugin's ("Update {name} to {name2}", "Retry {name}
 *   update to {name2}", its version); the names read from the label
 *   itself (`TEXT_NAMES`), each action only in its row.
 *
 * - The table of labels around one free value (`LABEL_PLACES`, #375): a
 *   place is a row of data, the element bb writes the label in, the words
 *   of bb's that tell it, and what its value may be; one reader for all
 *   (translator.ts `labelPlace`). `plugin-install`, `bundled-plugin-install`, `plugin-update`,
 *   `ai-service`, `provider-setup`, `machine-setup`, `worktree-paused`,
 *   `pull-request-status`; part 2: `plugin-schedule`, `cookie-import`,
 *   `server-move`, `task-prefix`, `renderer-choice`, `plugin-crash`,
 *   `provider-cli-job`; `attachment` (#343); part 3: `tasks`, `provider-row`,
 *   `project-variable`, `project-machine`, `machine-route`,
 *   `settings-button`, `plugin-page`, `updates-failed`, `automation-next`,
 *   `bb-update`, `compose-blocked`, `diff-file`, `plugin-warning`,
 *   `thread-project`, `resource-search`, and of rarer plugins
 *   `plugin-form`, `mcp`, `harness`, `branch-picker`, `pdf-preview`,
 *   `acp-registry`, `storage`, `shared-ports`; `attachment-size` (#445);
 *   `open-in` (#451); `changed-file` (#457).
 *
 * In the places of a machine's token, a checkout, an account, a connection, a skill, an
 * automation, a CSV table, a marketplace, a provider's notice, a panel's
 * tab, a queued message's sender, a terminal,
 * the warm worktrees and the usage panel's machine, every hint the translator reads holds the
 * name: one that no entry of the place gives stays English.
 *
 * An entry has `{name}`, and in a place with several names `{name2}` and
 * `{name3}` in turn, each once, one English spelling and one form; its
 * translation holds each of them exactly once: a name is never dropped or
 * doubled. Besides the names an entry may have one `{label}`, bb's own words
 * the hint holds beside the name with something of bb's between them (the
 * catalog's "Install <plugin> — 41 installs", "<plugin> installed — Built
 * in"): the hint still holds the place's name, and the label is what is
 * left between the entry's words, one line without a blank edge, which the
 * translator gives in the language's words like a template's `{label}`
 * (patterns.ts). An entry without a label that holds goes before every one
 * with. No other placeholder. No runtime imports, like patterns.ts: the
 * build (scripts/build-dictionary.mjs) loads it straight into Node.
 */

/**
 * bb's own statuses of a thread row's indicator (bb 0.52 plugin-frontend
 * `Td`, `kd`); a plugin may set a row status of its own instead
 * (`experimental_setThreadRowStatus`), which stays as written: a phone's
 * recent thread reads only these after its title (#375, part 3; the
 * translator and `bb i18n translate` alike).
 */
export const THREAD_INDICATOR_LABELS: ReadonlySet<string> = new Set([
  "Unread thread failed",
  "Thread needs user input",
  "Thread working with unsubmitted draft",
  "Workflow running",
  "Background agent running",
  "Background command running",
  "Plan mode active",
  "Thread working",
  "Queued message failed to send",
  "Thread has a message waiting to send",
  "Thread has unsubmitted draft",
  "Unread thread succeeded",
]);

/** The places whose hints hold their name, in the order the docs list them. */
export const NAME_PLACES = [
  "thread",
  "group",
  "machine",
  "project",
  "folder",
  "checkout",
  "plugin",
  "terminal",
  "warm-worktrees",
  "usage-machine",
  "account",
  "connection",
  "skill",
  "automation",
  "csv",
  "marketplace",
  "sortable",
  "provider-notice",
  "machine-token",
  "panel-tab",
  "queued-sender",
  "answer-field",
  "card",
  "host-notice",
  "menu-item",
  "tool-row",
  "notice-row",
  "queued-notice",
  "queued-wait",
  "usage-tab",
  "pull-request-label",
  "update-action",
] as const;

/**
 * A place of the name hints: one whose reader is code of its own
 * (`NAME_PLACES`), or one of the table of labels around one free value
 * (`LABEL_PLACES`, #375).
 */
export type NamePlace = (typeof NAME_PLACES)[number] | LabelPlaceId;

/**
 * The places of `NAME_PLACES` whose names the translator writes as the
 * place shows them, which may be in the language's words (translator.ts
 * `namePlace`, a place's `shown`): a built-in plugin's name, bb's own label
 * of a panel tab, a card or a sortable row, the sender of a queued message.
 * In every other place of the code a name stays as bb wrote it; a place of
 * `LABEL_PLACES` says so by its `shown`. The live check reads a place's
 * text so (#452).
 */
export const SHOWN_NAME_PLACES: ReadonlySet<NamePlace> = new Set<NamePlace>(["plugin", "panel-tab", "card", "sortable", "queued-sender"]);

/**
 * The places of `SHOWN_NAME_PLACES` that show bb's own label as the place
 * shows it, by an exact entry or a template (translator.ts `shownLabel`: a
 * panel tab, a card, a sortable row); in the others a shown name is an
 * exact entry's (a built-in plugin's name, the sender of a queued
 * message).
 */
export const SHOWN_LABEL_PLACES: ReadonlySet<NamePlace> = new Set<NamePlace>(["panel-tab", "card", "sortable"]);

/** How many names a hint of each place holds at most: `{name}` … `{nameN}`. */
const PLACE_NAMES: Readonly<Record<CodePlace, number>> = {
  thread: 1,
  group: 1,
  machine: 1,
  project: 1,
  folder: 1,
  checkout: 1,
  plugin: 1,
  terminal: 1,
  "warm-worktrees": 3,
  "usage-machine": 2,
  account: 1,
  connection: 1,
  skill: 2,
  automation: 1,
  csv: 1,
  marketplace: 1,
  sortable: 1,
  "provider-notice": 1,
  "machine-token": 1,
  "panel-tab": 1,
  "queued-sender": 1,
  "answer-field": 1,
  "card": 1,
  "host-notice": 1,
  "menu-item": 1,
  "tool-row": 1,
  "notice-row": 4,
  "queued-notice": 1,
  "queued-wait": 2,
  "usage-tab": 1,
  "pull-request-label": 1,
  "update-action": 2,
};

/**
 * The places whose hints may hold two names with no English word between
 * them: the usage panel's "<machine> <provider> usage". Elsewhere words
 * between two names tell where one ends ("Pool {name} {name2}" could split
 * "Pool A B C" two ways); here the page gives the machine's name, so the
 * hint is read with it (`translate`) and never split. Only `bb i18n
 * translate`, which explains a hint without the page, lists every reading
 * (`readingsIn`).
 */
export const ADJACENT_NAMES: ReadonlySet<NamePlace> = new Set<NamePlace>(["usage-machine"]);

/**
 * The places whose names the translator reads from the hint itself, not
 * from the page: a warning's or an error's message (`notice-row`), a
 * queued message's system notice and the parts of its wait
 * (`queued-notice`, `queued-wait`, read by bb's shapes in
 * queued-status.ts), GitHub PR Status's joined labels
 * (`pull-request-label`, read piece by piece by pull-request-labels.ts,
 * #404), Settings → Updates' actions after bb's state (`update-action`,
 * read piece by piece by update-hints.ts, #437). Two names there may
 * stand with a mark of bb's between them and no word ("<model> → <model>", "2/5", "held by <plugin>
 * · <reason>"): the translator takes an entry only where its words split
 * the message one way (`readingsIn`; a retry's hold where every split
 * reads the same).
 */
export const TEXT_NAMES: ReadonlySet<NamePlace> = new Set<NamePlace>(["notice-row", "queued-notice", "queued-wait", "pull-request-label", "update-action"]);

/**
 * A lead of a tool's row with the provider's label built from a value
 * (bb 0.52 thread-detail `Bf`, `tool-row`): a tool's name after one of
 * agent-words.ts `TOOL_NAME_LEADS`, or a machine's after bb harness's
 * "Reading on " and "Read on ", one space, then the name. Here, without
 * an import, so that the live check's page reads a row's title by it too
 * (agent-words.ts `isValueToolLead`, #464).
 */
export const VALUE_TOOL_LEAD = /^(?:Running|Ran|Reading on|Read on) \S/;

/**
 * What holds a label of a table place (`LABEL_PLACES`): a text node, one
 * of the element's hints, or the text of the tooltip (Radix's, in its
 * portal) whose trigger is the element (part 3: the trigger is the element
 * whose `aria-describedby` names the open tooltip, translator.ts
 * `tooltipHint`).
 */
export type LabelHolder = "text" | "aria-label" | "title" | "tooltip";

/**
 * What a value read from a label may be (`LABEL_VALUES`): a line of text, a
 * version as bb writes a plugin's ("1.4.0", "2.0.0-beta.1"), a date or a
 * time as the browser writes it with the year in full (`toLocaleString`,
 * `toLocaleDateString` with `year: "numeric"`: "12/23/2026, 7:15:00 AM",
 * "Dec 23, 2026", "23 дек. 2026 г.", "٢٣ ديسمبر ٢٠٢٦"; four digits of any
 * script in a row), an id, one word without a space (a plugin's id); part
 * 3: a count, digits as bb writes a number ("3"), a release of bb, a
 * version or the 7 characters of a commit bb shows for a source checkout
 * ("0.53.0", "a1b2c3d"), and a time as the browser writes one without the
 * year (`Intl.DateTimeFormat` with the month, the day, the hour and the
 * minute: "Dec 24, 7:15 PM", "24 дек., 19:15"; a digit of any script);
 * the number of a file's size before its unit as Tasks writes it (#445:
 * "12", "1.5").
 */
export type LabelValue = "line" | "version" | "date" | "id" | "count" | "release" | "time" | "size";

/**
 * bb's own words beside a label that tell its place (`LabelPlace.told`): an
 * element `at` in the label's closest `scope` (not the label's own element)
 * whose whole text, read as bb's English, is one of `english`; with
 * `absent`, no such element. There `{name}` (`{name2}`) stands for the name
 * the label holds, exactly as it holds it, and `{}` for any text of one
 * line.
 */
export interface LabelTold {
  readonly scope: string;
  readonly at: string;
  readonly english: readonly string[];
  /** These words must not stand there: no element `at` reads one of `english` (a claimant bb marks as its own). */
  readonly absent?: true;
}

/**
 * A place of bb's markup where bb writes a label around one free value in
 * a few common words (#375): "Install <plugin>?", "Refreshed <date>",
 * "Behind <branch>". A plain template of the same words would also read a
 * person's or an agent's words where bb shows them unprotected ("Behind
 * schedule", "Next steps"), so these labels are read only here, by entries
 * of `patterns.json` with the place's `place`, the value read from the
 * label itself by the entry's words and kept as written. One table, one
 * reader (translator.ts `labelPlace`): a place is data, not code.
 */
export interface LabelPlace {
  /** The `place` of its entries in patterns.json. */
  readonly place: string;
  /** The place in words: README, the review sheets, `bb i18n translate`. */
  readonly where: string;
  /** The entries' English the place reads, each with `{name}` (then `{name2}`), as bb builds them. */
  readonly shapes: readonly string[];
  /** What holds the label there: a text, or a hint. */
  readonly holds: readonly LabelHolder[];
  /**
   * The element bb writes the label in, as a CSS selector it matches: a
   * text's parent, a hint's element. A text is its only child, unless
   * `piece`.
   */
  readonly element: string;
  /** A text that stands among other nodes of its element (a spinner before it, a count before it). */
  readonly piece?: true;
  /**
   * Where a label of the place may still stand once bb changes what is
   * around it, as a CSS selector (`element` by default): broader than
   * `element`, which may name the label's place by its neighbours (`h2 +
   * p`, `:last-child`). When the told words change, the labels there are
   * read again (translator.ts `queueToldLabels`), so one that is no longer
   * the place's gets its English back.
   */
  readonly reread?: string;
  /** bb's words beside the label that tell the place and, with `{name}`, check its value; several must all stand there. */
  readonly told?: LabelTold | readonly LabelTold[];
  /** What the value may be, one kind for every value or one per slot (`{name}`, `{name2}`); a line by default. */
  readonly value?: LabelValue | readonly LabelValue[];
  /**
   * How the value shows in the translation: as written (by default), or a
   * plugin bb bundles in the language's words, its exact entry, as its row
   * on the Plugins page shows it (the glossary's plugin names); or (part 3)
   * a label of bb's own, its exact entry, as the place shows it beside the
   * label (a catalog shelf's heading). A name no entry knows stays as
   * written.
   */
  readonly shown?: "bb-plugin" | "bb-label";
  /**
   * The values bb writes in the place itself (#375, part 2): the titles of
   * its built-in registrations ("Composer", "Thread list"). A label around
   * one of them is bb's own words and reads their exact entry, as anywhere
   * else ("Composer crashed"); any other value reads the place's entry, kept
   * as written. No template reads a label there either way (it would read a
   * name: "Project: QA crashed").
   */
  readonly own?: readonly string[];
}

/** The told words of a row, each of which must stand beside its label (`LabelPlace.told`). */
export function toldOf(row: LabelPlace): readonly LabelTold[] {
  return row.told === undefined ? [] : "scope" in row.told ? [row.told as LabelTold] : (row.told as readonly LabelTold[]);
}

/**
 * The environment provider the new thread's composer shows (root-compose
 * `Gs`: the environment picker, its compact label, which the project's
 * picker beside it, `ic`, writes without `data-promptbox-hide-tiny`).
 */
const COMPOSER_PROVIDER =
  "[data-new-thread-footer] button[data-promptbox-shrinkable-control] [data-promptbox-compact-label][data-promptbox-hide-tiny]";

/**
 * A plugin form's field header (mcp-gateway `Zr`, the same in the Claude
 * Code and Codex settings): its label, "Optional", the clear button.
 */
const PLUGIN_FORM_ROWS = ["bb--mcp-gateway", "provider-claude-code", "provider-codex"].map(
  (id) => `[data-bb-plugin="${id}"] div.flex.items-center.gap-2`,
);
/** The MCP gateway's approval card in a thread (`oi`) and its approving button, the last of its footer. */
const MCP_CARD = '[data-bb-plugin="bb--mcp-gateway"] section.\\@container\\/approval';
const MCP_CARD_APPROVE = ":scope > div.flex.flex-wrap.items-center.justify-end.gap-2 > button:last-child";
/** Its form for several keys (`ri`): each key's label shown (`At`), not only for screen readers. */
const MCP_KEYS_FORM = '[data-bb-plugin="bb--mcp-gateway"] form:has(> div.min-w-0 > label.font-mono[for^="mcp-secret-"])';
/** Storage retention's row of a BB development instance (`nl`). */
const STORAGE_DEV_ROW = '[data-bb-plugin="bb--storage-retention"] div.flex.items-start.justify-between.gap-3';

/**
 * A menu of bb's choices (PluginChoiceSettings `z`): Radix's `role="menu"`,
 * or on a phone the drawer's list bb draws instead (index `vL`).
 */
const CHOICE_MENU = '[role="menu"], div.flex.flex-col.overflow-y-auto.p-2';

/**
 * A changed file's button in a thread's changed files (#457): the Git
 * plugin's section of the info panel (git `Pi` in the plugin kit's row,
 * plugin-frontend `Kd`, in bb's `section[data-info-section]`). It shows
 * the file's name, a name a person gave (translate.ts `FILE_NAME_SELECTOR`);
 * its `title` is bb's state (git `Ci`), " · " and the path, kept whole as
 * written. The state's icon before the button (`role="img"`, its
 * `aria-label` the state) tells a file's row from a commit's, whose
 * `title` is the commit's subject; the translator reads the `title` only
 * where that icon names the state the `title` starts with
 * (translator.ts `changedFileTitle`).
 */
export const CHANGED_FILE_BUTTON = 'section[data-info-section] li:has(> span[role="img"][aria-label]) > span > button[title]:first-child';

/**
 * The places of the table (#375, bb 0.52). A label there reads, in this
 * order: the user's own entry for the whole label (#191), the place's
 * entries with the value read from the label, else English. No other entry
 * reads a label there, an exact one neither (a machine named "Machine"
 * keeps its name in "Machine is paused", bb's own sentence elsewhere), and
 * no entry of these places reads anything anywhere else. A place is the
 * place only where its element is bb's and the words that tell it
 * (`told`) stand beside it: the translator reads a label again when they
 * come, change or go (translator.ts `queueToldLabels`).
 */
export const LABEL_PLACES = [
  // The Plugins page (ToolsView `Yr`, `Ur`): the dialog that installs a
  // plugin from the catalog, its title (`h2`) and its button (the last of
  // its footer, `Jt`), told by its description (the header's `p`, `Ur`); the
  // button also by the title, with the same plugin. A plugin bb bundles
  // shows in the language's words, as its row on the Plugins page does
  // (the glossary's plugin names, in quotes), a place of its own; a
  // third-party plugin's name as written, its button short: the footer
  // does not wrap, and the catalog's longest name ("Addy Osmani agent
  // skills for bb") leaves English 44 px.
  {
    place: "bundled-plugin-install",
    where: "the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name)",
    shapes: ["Install {name}?"],
    holds: ["text"],
    element: '[role="dialog"] h2',
    told: { scope: '[role="dialog"]', at: "h2 + p", english: ["Install this plugin, bundled with BB."] },
    shown: "bb-plugin",
  },
  {
    place: "plugin-install",
    where: "the Plugins page, the title of the dialog that installs a plugin (the plugin's name)",
    shapes: ["Install {name}?"],
    holds: ["text"],
    element: '[role="dialog"] h2',
    told: {
      scope: '[role="dialog"]',
      at: "h2 + p",
      english: ["Install this {} plugin from its listed npm package.", "Install this {} plugin from its listed source repository."],
    },
  },
  {
    place: "bundled-plugin-install",
    where: "the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name)",
    shapes: ["Install {name}"],
    holds: ["text"],
    element: '[role="dialog"] div.flex-col-reverse.gap-2 > button:last-child',
    reread: '[role="dialog"] button',
    piece: true,
    told: [
      { scope: '[role="dialog"]', at: "h2", english: ["Install {name}?"] },
      { scope: '[role="dialog"]', at: "h2 + p", english: ["Install this plugin, bundled with BB."] },
    ],
    shown: "bb-plugin",
  },
  {
    place: "plugin-install",
    where: "the Plugins page, the button of the dialog that installs a plugin (the plugin's name)",
    shapes: ["Install {name}"],
    holds: ["text"],
    element: '[role="dialog"] div.flex-col-reverse.gap-2 > button:last-child',
    reread: '[role="dialog"] button',
    piece: true,
    told: [
      { scope: '[role="dialog"]', at: "h2", english: ["Install {name}?"] },
      {
        scope: '[role="dialog"]',
        at: "h2 + p",
        english: ["Install this {} plugin from its listed npm package.", "Install this {} plugin from its listed source repository."],
      },
    ],
  },
  // The dialog that updates a plugin (ToolsView `ps`): the version it runs
  // under the title "Update <plugin> to <version>?", the day an update
  // failed under bb's "Update failed"; each the description in the
  // dialog's header (`qt`: the `p` right after the title), not the
  // plugin's own technical details below it.
  {
    place: "plugin-update",
    where: "the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed",
    shapes: ["Currently {name}"],
    holds: ["text"],
    element: '[role="dialog"] h2 + p',
    reread: '[role="dialog"] p',
    value: "version",
    told: { scope: '[role="dialog"]', at: "h2", english: ["Update {} to {}?"] },
  },
  {
    place: "plugin-update",
    where: "the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed",
    shapes: ["Failed on {name}."],
    holds: ["text"],
    element: '[role="dialog"] h2 + p',
    reread: '[role="dialog"] p',
    value: "date",
    told: { scope: '[role="dialog"]', at: "h2", english: ["Update failed"] },
  },
  // A plugin's update badge (ToolsView `ds`): the round button with bb's
  // update icon, its hint and the tooltip that repeats it.
  {
    place: "plugin-update",
    where: "the Plugins page, a plugin's update badge (the version)",
    shapes: ["Update to {name}"],
    holds: ["aria-label"],
    element: 'button.rounded-full[aria-label]:has(> svg[data-icon="Download"])',
    value: "version",
  },
  // Settings → AI services (SettingsView `Oa`, PluginChoiceSettings `z`):
  // the description of bb's "Automatic", always the menu's first item.
  {
    place: "ai-service",
    where: "Settings → AI services, the description of the choice \"Automatic\" (the service bb picks)",
    shapes: ["Currently using {name}."],
    holds: ["text"],
    element: '[role="menuitem"]:first-child > span.flex-col > span.text-xs:last-child',
    told: { scope: '[role="menuitem"]', at: "span.font-medium", english: ["Automatic"] },
  },
  // The composer's notice of a machine provider whose plugin needs
  // configuration (root-compose `fo`, the markup of the place
  // `provider-notice`): its title, the hint of the section around it and
  // the description bb writes when the plugin gives none, told by the
  // button "Configure <provider>" (two texts) with the same name.
  {
    place: "provider-setup",
    where: "the composer's notice of a machine provider that needs configuration (the provider's name)",
    shapes: ["{name} needs configuration"],
    holds: ["text"],
    element: 'section[aria-label] > [role="alert"] > div:first-child > div > p:first-child',
    told: { scope: '[role="alert"]', at: ":scope > div:nth-child(2):last-child > button", english: ["Configure {name}"] },
  },
  {
    place: "provider-setup",
    where: "the composer's notice of a machine provider that needs configuration (the provider's name)",
    shapes: ["{name} needs configuration"],
    holds: ["aria-label"],
    element: "section[aria-label]",
    told: {
      scope: "section[aria-label]",
      at: ':scope > [role="alert"] > div:nth-child(2):last-child > button',
      english: ["Configure {name}"],
    },
  },
  {
    place: "provider-setup",
    where: "the composer's notice of a machine provider that needs configuration (the provider's name)",
    shapes: ["{name} needs setting up."],
    holds: ["text"],
    element: 'section[aria-label] > [role="alert"] > div:first-child > div > p:nth-child(2)',
    told: { scope: '[role="alert"]', at: ":scope > div:first-child > div > p:first-child", english: ["{name} needs configuration"] },
  },
  // The composer's machine picker (root-compose `$s`, `ec`): the option
  // that sets a project up on a machine, under the machine's heading.
  {
    place: "machine-setup",
    where: "the composer's machine picker, the option that sets the project up on a machine (the machine's name)",
    shapes: ["Set up on {name}\u2026"],
    holds: ["text"],
    element: '[role="option"][data-value^="setup:"] span.whitespace-normal.break-words.text-xs:first-child',
    told: { scope: "[cmdk-group]", at: "[cmdk-group-heading] span.min-w-0.truncate", english: ["{name}", "On {name}"] },
  },
  // The Git plugin's Diff tab of a worktree on a paused machine (bb--git
  // `gu`), told by bb's sentence after it.
  {
    place: "worktree-paused",
    where: "the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name)",
    shapes: ["{name} is paused"],
    holds: ["text"],
    element: '[data-bb-plugin="bb--git"] [role="status"] > div > span:first-child',
    told: {
      scope: '[role="status"]',
      at: ":scope > div > span:nth-child(2)",
      english: ["bb reads this worktree's changes once the machine is resumed."],
    },
  },
  // GitHub PR Status (bb--github-pr-status): a pull request's status in
  // the list (`_e`, `[data-pull-request-status]`) and its next step (`ct`:
  // the composer's chip `Qt`, the thread's card `Ds`), around the base
  // branch.
  {
    place: "pull-request-status",
    where: "GitHub PR Status, a pull request's status and its next step (the base branch)",
    shapes: ["Behind {name}"],
    holds: ["text"],
    element: '[data-bb-plugin="bb--github-pr-status"] span[data-pull-request-status]',
  },
  {
    place: "pull-request-status",
    where: "GitHub PR Status, a pull request's status and its next step (the base branch)",
    shapes: ["Behind {name}", "Conflicts with {name}"],
    holds: ["text"],
    element: '[data-bb-plugin="bb--github-pr-status"] span.flex.min-w-0.items-center.gap-1 > span.min-w-0.truncate',
  },
  // Part 2 (#375). A plugin's page, its schedules (ToolsView `Hc`, `Uc`,
  // `Sc`): a schedule's detail is the error of its last run, else "Next
  // <date>". The server keeps an error exactly while the last run failed
  // (`claimPluginScheduledRun`, `recordPluginScheduleResult`), and the row's
  // glyph then is bb's `CircleX` (`wc`, `Ec`): the detail is the date only in
  // a row whose glyph is a clock or a check.
  {
    place: "plugin-schedule",
    where: "a plugin's page, a schedule's next run (the date)",
    shapes: ["Next {name}"],
    holds: ["text"],
    element:
      'tr:has(> th[scope="row"] [data-icon="Clock"]) > td > div.space-y-2:first-child, ' +
      'tr:has(> th[scope="row"] [data-icon="CircleCheck"]) > td > div.space-y-2:first-child',
    value: "date",
  },
  // The desktop app's dialog that imports a browser's cookies (SettingsView,
  // the import's steps): its title, after the browser's icon (`Dc`: its
  // image or bb's Globe), told by bb's description of the step right after
  // it. The browser's name as written.
  {
    place: "cookie-import",
    where: "the dialog that imports a browser's cookies into the BB browser: its title (the browser's name)",
    shapes: ["Checking {name}\u2026"],
    holds: ["text"],
    element: '[role="dialog"] h2',
    piece: true,
    told: { scope: '[role="dialog"]', at: "h2 + p", english: ["This only takes a moment."] },
  },
  {
    place: "cookie-import",
    where: "the dialog that imports a browser's cookies into the BB browser: its title (the browser's name)",
    shapes: ["Importing from {name}\u2026"],
    holds: ["text"],
    element: '[role="dialog"] h2',
    piece: true,
    told: { scope: '[role="dialog"]', at: "h2 + p", english: ["Reading and decrypting cookies. macOS may ask for Keychain access."] },
  },
  {
    place: "cookie-import",
    where: "the dialog that imports a browser's cookies into the BB browser: its title (the browser's name)",
    shapes: ["Import from {name}"],
    holds: ["text"],
    element: '[role="dialog"] h2',
    piece: true,
    told: { scope: '[role="dialog"]', at: "h2 + p", english: ["Which profile's cookies should be copied into the BB browser?"] },
  },
  // The server's move to another machine: the step that sends the data
  // (ServerMoveOverlayController `I`, bb's step id), the overlay's title,
  // told by bb's sentence under it with the same machine, and its sentence
  // under "Server moved to <machine>", the new address (`ee`, `P`).
  {
    place: "server-move",
    where: "the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address)",
    shapes: ["Sending data to {name}"],
    holds: ["text"],
    element: 'li[data-step="transfer"] > div > p > span:first-child',
  },
  {
    place: "server-move",
    where: "the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address)",
    shapes: ["Starting the server on {name}\u2026"],
    holds: ["text"],
    element: "[data-server-move-overlay] h2",
    told: {
      scope: "[data-server-move-overlay]",
      at: "h2 + p",
      english: [
        "The server on {name} is starting. This page opens {} as soon as it answers.",
        "{name} is switching over to the new server. This page opens it as soon as it's ready.",
      ],
    },
  },
  {
    place: "server-move",
    where: "the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address)",
    shapes: ["Reconnecting to {name}\u2026"],
    holds: ["text"],
    element: "[data-server-move-overlay] h2",
    told: {
      scope: "[data-server-move-overlay]",
      at: "h2 + p",
      english: ["The server on {name} is starting. This page reconnects as soon as it answers."],
    },
  },
  {
    place: "server-move",
    where: "the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address)",
    shapes: ["Opening the server at {name}\u2026"],
    holds: ["text"],
    element: "[data-server-move-overlay] h2 + p",
    reread: "[data-server-move-overlay] p",
    told: { scope: "[data-server-move-overlay]", at: "h2", english: ["Server moved to {}"] },
  },
  // Tasks, the dialog that creates a project (`Kd`; the plugin's portals
  // carry its id, `ut`): the hint under the prefix field while another
  // project uses it (`Ft`: the field's label, its input, the hint), told by
  // the dialog's title and that field's own label.
  {
    place: "task-prefix",
    where: "Tasks, the dialog that creates a project: the prefix field's hint (the other project's name)",
    shapes: ["Already used by {name}."],
    holds: ["text"],
    element: '[data-bb-plugin="tasks"] div.space-y-1\\.5 > input[aria-invalid="true"] + p',
    reread: '[data-bb-plugin="tasks"] div.space-y-1\\.5 > p',
    told: [
      { scope: '[role="dialog"]', at: "h2", english: ["New project"] },
      { scope: '[data-bb-plugin="tasks"] div.space-y-1\\.5', at: ":scope > label", english: ["Prefix"] },
    ],
  },
  // Settings, the card of the plugins that draw code blocks and directives
  // (PluginChoiceSettings `Y`, `Q`, `z`; settings-section `l`, `m`): the
  // label of a choice for some languages, in the card bb titles "Markdown"
  // and describes; and in a choice's menu, the description of a plugin that
  // claims it, its id before its own description (`B`), in a menu whose
  // first item is bb's "Automatic" or "Not chosen" of these choices (the
  // menu of an AI service shows a service's own status there, `Da`), on a
  // phone the drawer bb draws instead (`vL`, `bL`: no `role="menu"`, the
  // items keep theirs), never under a plugin bb bundles.
  {
    place: "renderer-choice",
    where: "Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description)",
    shapes: ["{name} code blocks"],
    holds: ["text"],
    element: 'section[data-settings-anchor="Markdown"] div.flex-wrap > p.text-sm:first-child',
    told: {
      scope: 'section[data-settings-anchor="Markdown"]',
      at: ":scope > div:first-child > div.min-w-0 > p",
      english: ["Choose how code blocks and directives are rendered in Markdown."],
    },
  },
  // Part 3: the card of the plugins that open files (PluginChoiceSettings
  // `be`, `ge`), a choice's label for some extensions, each with bb's dot
  // before it; the same card's choice of file names reads its own template
  // ("Files named {name}", `pe`). bb's own choices keep their exact entries
  // (".markdown, .md, .mdx files", ".pdf files").
  {
    place: "renderer-choice",
    where: "Settings, the plugins that open files: a choice's label (the extensions)",
    shapes: [".{name} files"],
    holds: ["text"],
    element: 'section[data-settings-anchor="File openers"] div.flex-wrap > p.text-sm:first-child',
    told: {
      scope: 'section[data-settings-anchor="File openers"]',
      at: ":scope > div:first-child > div.min-w-0 > p",
      english: ["Automatically use matching plugins, or choose a viewer for each file type. Right-click a file link for a one-off choice."],
    },
    own: ["markdown, .md, .mdx", "pdf"],
  },
  {
    place: "renderer-choice",
    where: "Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description)",
    shapes: ["{name} plugin. {name2}"],
    holds: ["text"],
    element: '[role="menuitem"]:not(:first-child) > span.flex-col > span.text-xs:last-child',
    reread: '[role="menuitem"] > span.flex-col > span.text-xs:last-child',
    value: ["id", "line"],
    told: [
      { scope: CHOICE_MENU, at: ':scope > [role="menuitem"]:first-child > span.flex-col > span.font-medium', english: ["Automatic", "Not chosen"] },
      {
        scope: CHOICE_MENU,
        at: ':scope > [role="menuitem"]:first-child > span.flex-col > span.text-xs:last-child',
        english: ["Chooses {}.", "Shows a plugin picker in the message, with the directive text, until you pick a plugin."],
      },
      // A plugin bb bundles writes its own description there (`B`, "<title> (from bb)").
      { scope: '[role="menuitem"]', at: ":scope > span.flex-col > span.font-medium", english: ["{} (from bb)"], absent: true },
    ],
  },
  // A plugin's composer or thread list that crashed: the toast's title,
  // told by bb's description in the same toast, which names the plugin's id
  // (plugin-frontend `b4`, index `due`, the slot's `onCrash`), and the
  // placeholder bb draws in its place (index, `ZJ` and the composer's: bb's
  // attribute of a crashed one). The plugin's title as its registration
  // names it; bb's own composer and thread list (`bb--composer`,
  // `thread-list`, "Composer", "Thread list") keep the exact entries of
  // their sentences.
  {
    place: "plugin-crash",
    where: "a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title)",
    shapes: ["{name} crashed"],
    holds: ["text"],
    element: '[data-sonner-toast] [data-testid="app-toast-title"]',
    told: {
      scope: "[data-sonner-toast]",
      at: '[data-testid="app-toast-description"]',
      english: [
        "The bb--composer plugin's composer stopped working.",
        "The bb--composer plugin's composer stopped working; showing {} until you reload it.",
        "The thread-list plugin's thread list stopped working.",
        "The thread-list plugin's thread list stopped working; showing {} until you reload it.",
      ],
    },
    own: ["Composer", "Thread list"],
  },
  {
    place: "plugin-crash",
    where: "a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title)",
    shapes: ["{name} crashed"],
    holds: ["text"],
    element: '[data-sonner-toast] [data-testid="app-toast-title"]',
    told: {
      scope: "[data-sonner-toast]",
      at: '[data-testid="app-toast-description"]',
      english: [
        "The {} plugin's composer stopped working.",
        "The {} plugin's composer stopped working; showing {} until you reload it.",
        "The {} plugin's thread list stopped working.",
        "The {} plugin's thread list stopped working; showing {} until you reload it.",
      ],
    },
  },
  {
    place: "plugin-crash",
    where: "a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title)",
    shapes: ["{name} stopped working."],
    holds: ["text"],
    element: '[data-composer-placeholder="crashed"] > span:first-child',
    own: ["Composer"],
  },
  {
    place: "plugin-crash",
    where: "a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title)",
    shapes: ["{name} stopped working."],
    holds: ["text"],
    element: '[data-thread-list-placeholder="crashed"] > span:first-child',
    own: ["Thread list"],
  },
  // A provider CLI's install or update that failed (root-compose `qa`): the
  // toast's title, told by bb's "View log" in the same toast, and the
  // title of the dialog that shows the log (ProviderCliInstallLogDialog; on
  // a phone in a drawer, its content in bb's `div.grid`, thread-and-compose
  // `ya`).
  {
    place: "provider-cli-job",
    where: "a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name)",
    shapes: ["{name} install failed", "{name} update failed"],
    holds: ["text"],
    element: '[data-sonner-toast] [data-testid="app-toast-title"]',
    told: { scope: "[data-sonner-toast]", at: "div.flex-wrap > button", english: ["View log"] },
  },
  {
    place: "provider-cli-job",
    where: "a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name)",
    shapes: ["{name} install log", "{name} update log"],
    holds: ["text"],
    element: '[role="dialog"]:has(> div.relative > pre) > div > h2, [role="dialog"] div.grid:has(> div.relative > pre) > div > h2',
  },
  // Part 3 (#375). Tasks (`[data-bb-plugin="tasks"]`, its page, panel and
  // portals): the buttons of a row that name the row's own item, each told
  // by the name the row shows (`{name}`).
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Parent of {name}", "Rename folder {name}", "Delete folder {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] div.flex.items-center.gap-2.px-3.py-2 > [aria-label]',
    told: { scope: '[data-bb-plugin="tasks"] div.flex.items-center.gap-2.px-3.py-2', at: ":scope > span.flex-1.truncate.text-sm", english: ["{name}"] },
  },
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Edit label {name}", "Delete label {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] div.group.flex.items-center.gap-2 > button[aria-label]',
    told: { scope: '[data-bb-plugin="tasks"] div.group.flex.items-center.gap-2', at: ":scope > span.flex-1.text-sm", english: ["{name}"] },
  },
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Edit preset {name}", "Delete preset {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] tr > td:last-child > span > button[aria-label]',
    told: { scope: '[data-bb-plugin="tasks"] tr', at: ":scope > td:first-child > span.flex.items-center.gap-2", english: ["{name}"] },
  },
  // The panel's list of agent presets (`vi`): a preset's button, its hint.
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Edit preset {name}"],
    holds: ["title"],
    element: '[data-bb-plugin="tasks"] button[title]',
    told: { scope: '[data-bb-plugin="tasks"] button[title]', at: ":scope > span.min-w-0.flex-1.truncate", english: ["{name}"] },
  },
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Detach {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] div.mb-2.flex.items-center.gap-3 > button[aria-label]',
    told: {
      scope: '[data-bb-plugin="tasks"] div.mb-2.flex.items-center.gap-3',
      at: ":scope > div.min-w-0.flex-1 > div.truncate.text-sm.font-medium",
      english: ["{name}"],
    },
  },
  // The comment box's switch that notifies the agent that replied last
  // (`iz`; the thread's title stands in the activity above, not beside it):
  // bb's own words when there is none.
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Notify {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] button[role="switch"].mr-auto[aria-checked][aria-disabled][aria-label]',
  },
  // An attached image (`ez`, told by the file's name in its caption) and
  // an upload that failed (`qs`, told by the file's name in its chip).
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["View {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] figure > button[aria-label]',
    told: { scope: '[data-bb-plugin="tasks"] figure', at: ":scope > figcaption", english: ["{name}"] },
  },
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Retry upload of {name}", "Remove {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] span.inline-flex.rounded-md.border > button[aria-label]',
    told: { scope: '[data-bb-plugin="tasks"] span.inline-flex.rounded-md.border', at: ":scope > span.max-w-40.truncate", english: ["{name}"] },
  },
  // A task's attachments (`Ty`, #445): a file's row, told by the name in its
  // link, and an image's tile, told by the name its button shows on hover;
  // each with the button that removes it.
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Remove {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] div.flex.items-center.gap-2.rounded-md.border > button[aria-label]',
    told: {
      scope: '[data-bb-plugin="tasks"] div.flex.items-center.gap-2.rounded-md.border',
      at: ":scope > a > span.min-w-0 > span.block.truncate",
      english: ["{name}"],
    },
  },
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Remove {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] div.group.relative.overflow-hidden.rounded-md.border > button[aria-label]',
    told: {
      scope: '[data-bb-plugin="tasks"] div.group.relative.overflow-hidden.rounded-md.border',
      at: ":scope > button[title] > span.absolute.truncate",
      english: ["{name}"],
    },
  },
  // The hint "<file> · <size>" (#445) of a comment's file (`QB`, told by the
  // name and the size it shows) and of a task's image (`Ty`, told by the
  // name its tile shows on hover): the name as written, the size in the
  // words of the language's "{n} KB" and "{n} MB" (bb's `In`: whole
  // kilobytes, megabytes with one decimal). A file under a kilobyte ("<file>
  // · 12 B") stays English: one letter of bb's is no hint's English words,
  // and bb's "12 B" has no template either. A comment's file has a row per
  // unit, so the size its chip shows tells the hint's unit too.
  {
    place: "attachment-size",
    where: "Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size)",
    shapes: ["{name} · {name2} KB"],
    holds: ["title"],
    element: '[data-bb-plugin="tasks"] a.inline-flex.max-w-60.rounded-md.border[title]',
    value: ["line", "size"],
    told: [
      { scope: '[data-bb-plugin="tasks"] a.inline-flex.max-w-60.rounded-md.border[title]', at: ":scope > span.min-w-0 > span.block.truncate", english: ["{name}"] },
      {
        scope: '[data-bb-plugin="tasks"] a.inline-flex.max-w-60.rounded-md.border[title]',
        at: ":scope > span.min-w-0 > small",
        english: ["{name2} KB"],
      },
    ],
  },
  {
    place: "attachment-size",
    where: "Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size)",
    shapes: ["{name} · {name2} MB"],
    holds: ["title"],
    element: '[data-bb-plugin="tasks"] a.inline-flex.max-w-60.rounded-md.border[title]',
    value: ["line", "size"],
    told: [
      { scope: '[data-bb-plugin="tasks"] a.inline-flex.max-w-60.rounded-md.border[title]', at: ":scope > span.min-w-0 > span.block.truncate", english: ["{name}"] },
      {
        scope: '[data-bb-plugin="tasks"] a.inline-flex.max-w-60.rounded-md.border[title]',
        at: ":scope > span.min-w-0 > small",
        english: ["{name2} MB"],
      },
    ],
  },
  {
    place: "attachment-size",
    where: "Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size)",
    shapes: ["{name} · {name2} KB", "{name} · {name2} MB"],
    holds: ["title"],
    element: '[data-bb-plugin="tasks"] div.group.relative.overflow-hidden.rounded-md.border > button[title]',
    value: ["line", "size"],
    told: {
      scope: '[data-bb-plugin="tasks"] div.group.relative.overflow-hidden.rounded-md.border > button[title]',
      at: ":scope > span.absolute.truncate",
      english: ["{name}"],
    },
  },
  // A task's row in the list (`[data-task-key]`): the button over it, told
  // by the key and the title it shows; the button that opens a task in the
  // Tasks panel (`Hb`), around the task's key alone.
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Open {name}: {name2}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] [data-task-key] > button.absolute.inset-0[aria-label]',
    value: ["id", "line"],
    told: [
      { scope: '[data-bb-plugin="tasks"] [data-task-key]', at: ":scope > span.col-start-2.row-start-2", english: ["{name}"] },
      { scope: '[data-bb-plugin="tasks"] [data-task-key]', at: ":scope > span.col-span-2.row-start-1", english: ["{name2}"] },
    ],
  },
  {
    place: "tasks",
    where: "Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it",
    shapes: ["Open {name} in Tasks"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="tasks"] button.relative.z-10.size-8.shrink-0[aria-label]',
    value: "id",
    // The task tab (`O$`, the key before the button). The task's card in a
    // message (`Qd`, a message directive) stands in its protected Markdown.
    told: { scope: '[data-bb-plugin="tasks"] div.h-10.border-b', at: ":scope > div.font-mono", english: ["{name}"] },
  },
  // Settings → Providers, a provider's row (SettingsView `ea`, `na`;
  // settings-section `d`): its menu, told by the name the row shows.
  {
    place: "provider-row",
    where: "Settings → Providers, a provider's menu (the provider's name)",
    shapes: ["Actions for {name}"],
    holds: ["aria-label"],
    element: 'div.flex.items-center.gap-3.py-2\\.5 > button[aria-haspopup="menu"][aria-label]',
    told: { scope: "div.flex.items-center.gap-3.py-2\\.5", at: ":scope > span.min-w-0.flex-1.truncate.font-medium", english: ["{name}"] },
  },
  // Settings → Projects, a variable's row (ProjectsSettingsSection `Ce`,
  // `we`): a global variable's override button, its saved key of one word;
  // a variable's value field, around what its name field holds.
  {
    place: "project-variable",
    where: "Settings → Projects, a variable's override button and its value field (the variable's name)",
    shapes: ["Override {name}"],
    holds: ["aria-label"],
    element: "div.\\@container\\/variable button[aria-label]",
    value: "id",
  },
  // The value field is named by the variable's name field, the first in
  // the row; bb's "variable 2" while that field is empty (React keeps an
  // input's `value` attribute in step with what it holds), the row before
  // the one of a name.
  {
    place: "project-variable",
    where: "Settings → Projects, a variable's override button and its value field (the variable's name)",
    shapes: ["Value for variable {name}"],
    holds: ["aria-label"],
    element: 'div.\\@container\\/variable:has(> div > input:first-child[value=""]) div.relative > input[aria-label]',
    value: "count",
  },
  {
    place: "project-variable",
    where: "Settings → Projects, a variable's override button and its value field (the variable's name)",
    shapes: ["Value for {name}"],
    holds: ["aria-label"],
    element: "div.\\@container\\/variable div.relative > input[aria-label]",
  },
  // A project's settings page, a machine's row without a checkout
  // (ProjectDetailSettingsView `Ie`): its "Set up" button, told by the
  // machine's link in the row.
  {
    place: "project-machine",
    where: "a project's settings page, the button that sets the project up on a machine (the machine's name)",
    shapes: ["Set up on {name}"],
    holds: ["aria-label"],
    element: '[role="listitem"] [data-settings-control] > button[aria-label]',
    told: { scope: '[role="listitem"]', at: ':scope > div:first-child > div > span > a[href*="/settings/machines/"]', english: ["{name}"] },
  },
  // The dialog that adds a machine, its routes (AddMachineDialog `xe`,
  // `be`): the local network's "Add" button, told by the route's name in
  // its row; an address's copy button, told by the address before it.
  {
    place: "machine-route",
    where: "the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address)",
    shapes: ["Add {name}"],
    holds: ["aria-label"],
    element: '[role="listitem"] div.flex.min-h-8.items-center.gap-3 > button[aria-label]',
    told: { scope: "div.flex.min-h-8.items-center.gap-3", at: ":scope > div.min-w-0.flex-1 > p.text-sm.text-foreground", english: ["{name}"] },
  },
  {
    place: "machine-route",
    where: "the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address)",
    shapes: ["Copy {name}"],
    holds: ["aria-label"],
    element: "span.flex.min-w-0.items-center.gap-1 > button[aria-label]",
    told: { scope: "span.flex.min-w-0.items-center.gap-1", at: ":scope > span.truncate", english: ["{name}"] },
  },
  // The sidebar's settings button (index `Sfe`), or its link in the list
  // layout (`zfe`, `Rue`), with its shortcut, bb's or the one a person
  // recorded, kept as written; its tooltip repeats it.
  {
    place: "settings-button",
    where: "the sidebar's settings button, with its shortcut",
    shapes: ["Settings ({name})"],
    holds: ["aria-label"],
    element: 'button[aria-keyshortcuts][aria-label]:has(> svg[data-icon="Settings"]), a#sidebar-footer-settings[aria-keyshortcuts][aria-label]',
  },
  // The Plugins page (ToolsView): a catalog shelf's link (`Qo`, the
  // shelf's `browseAction`, resource-list `xt`), told by the shelf's
  // heading, bb's own label in the language's words; the carousel of a
  // plugin's screenshots (`Va`); a plugin's update button in its page's
  // Details (`oc`, resource-list `be`), its name and the version.
  {
    place: "plugin-page",
    where: "the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version)",
    shapes: ["View all {name}"],
    holds: ["aria-label"],
    element: "section.\\@container\\/resource-shelf > div.flex.min-w-0.items-end > div.shrink-0 > a[aria-label]",
    // The shelf's header (its heading and its link), not the shelf: its cards change often.
    told: {
      scope: "section.\\@container\\/resource-shelf > div.flex.min-w-0.items-end",
      at: ":scope > div.min-w-0.flex-1 > div.flex.min-w-0.items-center > .truncate",
      english: ["{name}"],
    },
    shown: "bb-label",
  },
  {
    place: "plugin-page",
    where: "the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version)",
    shapes: ["{name} screenshots"],
    holds: ["aria-label"],
    element: 'div[role="region"][aria-roledescription="carousel"][aria-label]',
  },
  // A screenshot opened in bb's lightbox (plugin-sdk-thread-members `ct`,
  // `st`): its title for screen readers, right before the image, which only
  // a plugin's screenshots load without a referrer (ToolsView `fo`).
  {
    place: "plugin-page",
    where: "the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version)",
    shapes: ["{name} screenshots"],
    holds: ["text"],
    element: 'div[role="dialog"][aria-modal="true"] > h2.sr-only:first-child:has(+ img[referrerpolicy="no-referrer"])',
  },
  {
    place: "plugin-page",
    where: "the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version)",
    shapes: ["Update {name} to {name2}"],
    holds: ["aria-label"],
    element: 'section[data-resource-detail-section] > div:first-child > div > button[aria-label]:has(> svg[data-icon="Download"])',
    value: ["line", "release"],
    told: { scope: "section[data-resource-detail-section]", at: ":scope > div:first-child > h2", english: ["Details"] },
  },
  // Settings → Updates, a machine's row (SettingsView `is`, `No`): the
  // status of its provider CLIs' failed updates, one provider's name or,
  // for several, their count; one wording reads both ("failed to update:
  // Codex", "… : 3").
  {
    place: "updates-failed",
    where: "Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count)",
    shapes: ["{name} failed"],
    holds: ["text"],
    element: "[data-updates-machine] span.font-semibold.text-destructive",
  },
  // The automations plugin's section of a thread's info panel (`Pg`,
  // `Ul`, the host's `experimental_InfoListRow`): an automation's next run,
  // a time without the year, at the row's end, where only bb's words of
  // its state stand ("Running", "Paused").
  {
    place: "automation-next",
    where: "a thread's info panel, the automations section: an automation's next run (the time)",
    shapes: ["Next {name}"],
    holds: ["text"],
    element: '[data-bb-plugin="automations"] li > span.shrink-0.text-2xs.text-subtle-foreground.tabular-nums',
    value: "time",
  },
  // A sidebar slot's plugin that crashed (index `Efe`, `qX`): the error
  // toast's description, told by bb's title; the slot's title and the
  // plugin's id.
  {
    place: "plugin-crash",
    where: "a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id)",
    shapes: ["{name} ({name2}) stopped working."],
    holds: ["text"],
    element: '[data-sonner-toast] [data-testid="app-toast-description"]',
    value: ["line", "id"],
    told: {
      scope: "[data-sonner-toast]",
      at: '[data-testid="app-toast-title"]',
      english: ["Sidebar header plugin crashed", "Sidebar navigation plugin crashed"],
    },
  },
  // bb's update that failed (index `n$`): the error toast's title, told by
  // bb's action "Details"; a version, or a source checkout's commit.
  {
    place: "bb-update",
    where: "the toast of bb's update that failed (the version)",
    shapes: ["Update to {name} failed"],
    holds: ["text"],
    element: '[data-sonner-toast] [data-testid="app-toast-title"]',
    value: "release",
    told: { scope: "[data-sonner-toast]", at: "div.flex-wrap > button", english: ["Details"] },
  },
  // The composer's send button (bb's composer, `VO`): its hint is the
  // reason a send is blocked, and so is the tooltip over its wrapper
  // (`[data-promptbox-submit-disabled-reason]`, the tooltip's trigger).
  // bb's own reason names the environment provider whose input is not
  // set yet (root-compose: "Configure <provider>", the machine provider's
  // "Configure <provider>."), the provider the environment picker of the
  // same composer shows (`compactModeLabel`); a provider's own reason in
  // the same place is read only where it names that provider so.
  // Two rows: a provider named "Acme." would let both shapes read
  // "Configure Acme." (`readLabel`), each has what tells it. A provider
  // whose picker shows another name (a composed one) stays English.
  {
    place: "compose-blocked",
    where: "the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name)",
    shapes: ["Configure {name}"],
    holds: ["aria-label", "tooltip"],
    element: "button[data-promptbox-submit-action][aria-label], span[data-promptbox-submit-disabled-reason]",
    told: { scope: "[data-promptbox-shell]", at: COMPOSER_PROVIDER, english: ["{name}"] },
  },
  {
    place: "compose-blocked",
    where: "the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name)",
    shapes: ["Configure {name}."],
    holds: ["aria-label", "tooltip"],
    element: "button[data-promptbox-submit-action][aria-label], span[data-promptbox-submit-disabled-reason]",
    told: { scope: "[data-promptbox-shell]", at: COMPOSER_PROVIDER, english: ["{name}"] },
  },
  // A file's header in a diff: the Git plugin's checkbox "Viewed" (told
  // by bb's word beside it), the GitHub plugin's toggle (told by the path
  // after it).
  {
    place: "diff-file",
    where: "a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file)",
    shapes: ["Viewed {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="bb--git"] label > button[role="checkbox"][aria-label]',
    told: { scope: '[data-bb-plugin="bb--git"] label', at: ":scope > span", english: ["Viewed"] },
  },
  {
    place: "diff-file",
    where: "a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file)",
    shapes: ["Expand {name} diff", "Collapse {name} diff"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="github"] div.relative.flex.w-full.select-none > button[aria-label][aria-expanded]',
    told: { scope: '[data-bb-plugin="github"] div.relative.flex.w-full.select-none', at: ":scope > .truncate.font-mono", english: ["{name}"] },
  },
  // A thread's changed files in the Git plugin's section of its info panel
  // (`CHANGED_FILE_BUTTON`, #457).
  {
    place: "changed-file",
    where: "a thread's changed files (Git), the title of a file's button (the file's path)",
    shapes: [
      "Modified · {name}",
      "Added · {name}",
      "Deleted · {name}",
      "Renamed · {name}",
      "Copied · {name}",
      "Conflict · {name}",
      "Unknown · {name}",
    ],
    holds: ["title"],
    element: CHANGED_FILE_BUTTON,
  },
  // The sidebar's warning of a plugin that is not running (index `Uue`,
  // `Vue`): its link's hint, its text for screen readers and the tooltip
  // that repeats them; the plugin's name and its own detail as written.
  {
    place: "plugin-warning",
    where: "the sidebar's warning of a plugin that is not running (the plugin's name, its detail)",
    shapes: ["{name} is not running", "{name} is incompatible", "{name} is not running: {name2}", "{name} is incompatible: {name2}"],
    holds: ["aria-label"],
    element: 'a[data-testid="sidebar-plugin-attention-glyph"][aria-label]',
  },
  {
    place: "plugin-warning",
    where: "the sidebar's warning of a plugin that is not running (the plugin's name, its detail)",
    shapes: ["{name} is not running", "{name} is incompatible", "{name} is not running: {name2}", "{name} is incompatible: {name2}"],
    holds: ["text"],
    element: 'a[data-testid="sidebar-plugin-attention-glyph"] > span.sr-only',
  },
  // The thread list's icon of a thread from another project (`dC`), its
  // hint and the tooltip that repeats it.
  {
    place: "thread-project",
    where: "the thread list, the icon of a thread from another project (the project's name)",
    shapes: ["In project {name}"],
    holds: ["aria-label"],
    element: "span[data-sidebar-thread-cross-project][aria-label]",
  },
  // A thread's header (thread-detail `I$`, #451): the split button that opens
  // the thread's folder in an app, its main button (hint "Open folder in
  // <app>", the app's icon) beside the button of its menu; the tooltip over
  // the main button names the app as the menu's items do ("Open in <app>",
  // `menu-item`), as written.
  {
    place: "open-in",
    where: "a thread's header, the tooltip of the button that opens its folder in an app (the app's name)",
    shapes: ["Open in {name}"],
    holds: ["tooltip"],
    element: 'div.inline-flex.items-center:has(> span.inline-flex > button[aria-haspopup="menu"]) > button.rounded-r-none[aria-label]:first-child',
  },
  // A resource list's search button while its field is folded (resource-list
  // `K`, also the automations and skills lists): the tooltip over it holds
  // the query, which the button's own hint does not.
  {
    place: "resource-search",
    where: "a list's folded search button, its tooltip (the query typed)",
    shapes: ["Search: {name}"],
    holds: ["tooltip"],
    element: '[data-resource-toolbar] form[role="search"] button[aria-label]:has([data-icon="Search"])',
  },
  // Rank D, cheap rows (#375, part 3). A form field of a plugin's settings
  // or of an MCP server's form (mcp-gateway `Zr`, the same in the Claude
  // Code and Codex settings): its clear button, told by the field's label.
  {
    place: "plugin-form",
    where: "a plugin's form field, its clear button (the field's title)",
    shapes: ["Clear {name}"],
    holds: ["aria-label"],
    element: PLUGIN_FORM_ROWS.map((row) => `${row} > label ~ button[aria-label]`).join(", "),
    // Also once the field's label went: its button no longer the place's.
    reread: PLUGIN_FORM_ROWS.map((row) => `${row} > button[aria-label]`).join(", "),
    told: { scope: PLUGIN_FORM_ROWS.join(", "), at: ":scope > label", english: ["{name}"] },
  },
  // The MCP gateway (`bb--mcp-gateway`): a connection's switch in a thread
  // (`ld`), a tool's switch (`Yc`, told by the tool's name in its row), the
  // heading of a sign-in that needs more access (told by the connection's
  // name above it).
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["{name} in this thread"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="bb--mcp-gateway"] button[role="switch"][aria-label]',
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["{name} on for agents"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="bb--mcp-gateway"] div[role="listitem"] > button[role="switch"][aria-label]',
    told: { scope: '[data-bb-plugin="bb--mcp-gateway"] div[role="listitem"]', at: ":scope > div > p.font-mono", english: ["{name}"] },
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["{name} needs more access"],
    holds: ["text"],
    element: '[data-bb-plugin="bb--mcp-gateway"] div.space-y-3.text-sm > div.space-y-1 > p.font-medium',
    told: {
      scope: '[data-bb-plugin="bb--mcp-gateway"] div.space-y-3.text-sm',
      at: ":scope > div:first-child > span.truncate:not(.font-mono)",
      english: ["{name}"],
    },
  },
  // Its approval card in a thread (`oi`): the title and the card's hint,
  // told by bb's button that approves ("Add", "Apply"); a project's row,
  // its value told by bb's detail under it, its label told by the detail
  // of its value, the audience's option of this project; the headers a key
  // is sent as, told by bb's value of the row ("An API key, which you enter
  // next"). Its form of several keys (`ri`, a label of each key): the title.
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["Add {name}?"],
    holds: ["text", "aria-label"],
    element: `${MCP_CARD} > h3, ${MCP_CARD}[aria-label]`,
    told: { scope: MCP_CARD, at: MCP_CARD_APPROVE, english: ["Add"] },
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["Change {name}?"],
    holds: ["text", "aria-label"],
    element: `${MCP_CARD} > h3, ${MCP_CARD}[aria-label]`,
    told: { scope: MCP_CARD, at: MCP_CARD_APPROVE, english: ["Apply"] },
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["This project ({name})"],
    holds: ["text"],
    element: `${MCP_CARD} dd > span:first-child`,
    told: { scope: `${MCP_CARD} dd`, at: ":scope > span.block", english: ["Every thread in this project can use it."] },
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["Project {name}"],
    holds: ["text"],
    element: `${MCP_CARD} dd > span:first-child`,
    told: { scope: `${MCP_CARD} dd`, at: ":scope > span.block", english: ["Every thread in that project can use it."] },
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["This project ({name})", "Project {name}"],
    holds: ["text"],
    element: `${MCP_CARD} dl > div.contents > dt`,
    told: { scope: `${MCP_CARD} dl > div.contents`, at: ":scope > dd > span.block", english: ["Every thread in the project is affected."] },
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["This project ({name})"],
    holds: ["text"],
    element: `${MCP_CARD} label[for$="-projects-project"]`,
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["Sent as the {name} header.", "Sent as the {name} headers."],
    holds: ["text"],
    element: `${MCP_CARD} dd > span.block`,
    told: {
      scope: `${MCP_CARD} dd`,
      at: ":scope > span:first-child",
      english: ["An API key, which you enter next", "{} keys, which you enter next", "A new API key, which you enter next", "{} new keys, which you enter next"],
    },
  },
  {
    place: "mcp",
    where: "the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers)",
    shapes: ["Keys for {name}"],
    holds: ["text", "aria-label"],
    element: `${MCP_KEYS_FORM} > div.space-y-0\\.5 > h3, ${MCP_KEYS_FORM}[aria-label]`,
  },
  // bb harness (`bb--harness`), its sign-ins in Settings (`Pr`, `Ir`,
  // `xn`, `Cr`, `Sr`): an account's and a provider's buttons in a row's
  // control, the heading of a new account (no meta after it: a heading with
  // meta is an account's own label, kept as written), the API key's and
  // the account name's fields.
  {
    place: "harness",
    where: "bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account)",
    shapes: ["Sign in to another {name} account", "Sign in to {name} again", "Add an API key for {name}", "Use an API key for {name}", "Actions for {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="bb--harness"] [role="listitem"] [data-settings-control] button[aria-label]',
  },
  {
    place: "harness",
    where: "bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account)",
    shapes: ["New {name} account"],
    holds: ["text"],
    element: '[data-bb-plugin="bb--harness"] [role="listitem"] > div:first-child > div.break-words > span:first-child:last-child',
  },
  {
    place: "harness",
    where: "bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account)",
    shapes: ["{name} API key"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="bb--harness"] form div.flex.max-w-md.items-center.gap-2 > input[type="password"][aria-label]',
  },
  {
    place: "harness",
    where: "bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account)",
    shapes: ["Name of {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="bb--harness"] form div.flex.max-w-md.items-center.gap-2 > input[aria-label]:not([type="password"])',
  },
  // The checkout picker (environment-project-checkout `Q`, `q`): the row
  // that uses the branch typed, bb's own `data-value`; its hint and its text.
  {
    place: "branch-picker",
    where: "the checkout picker, the row that uses the branch typed (the branch)",
    shapes: ["Use {name}"],
    holds: ["title"],
    element: 'button[data-branch-picker-row][data-value="use-query"]',
  },
  {
    place: "branch-picker",
    where: "the checkout picker, the row that uses the branch typed (the branch)",
    shapes: ["Use {name}"],
    holds: ["text"],
    element: 'button[data-branch-picker-row][data-value="use-query"] > span.flex-1',
  },
  // The PDF viewer (pdf-preview `Y`): its status while the viewer beside it renders the file.
  {
    place: "pdf-preview",
    where: "the PDF viewer, its status while it renders the file (the file)",
    shapes: ["Rendering {name}"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="pdf-preview"] div[role="status"][aria-label]:has(+ iframe)',
  },
  // The ACP registry (provider-acp `yt`, `Nt`): an agent's command, a line
  // of its own under the agent's own description.
  {
    place: "acp-registry",
    where: "the ACP agent registry, an agent's command (the command)",
    shapes: ["Runs {name}"],
    holds: ["text"],
    element: '[data-bb-plugin="provider-acp"] span.block.break-all',
  },
  // Storage retention (`bb--storage-retention`), a BB development
  // instance's row (`nl`): its checkbox and its menu, told by the thread's
  // title or the folder's name the row shows.
  {
    place: "storage",
    where: "storage retention, a BB development instance's checkbox and menu (the thread's title or the folder)",
    shapes: ["Select {name}", "Actions for {name}"],
    holds: ["aria-label"],
    element:
      `${STORAGE_DEV_ROW} > button[role="checkbox"][aria-label], ` +
      `${STORAGE_DEV_ROW} > div.flex.h-5 > button[aria-haspopup="menu"][aria-label]`,
    told: {
      scope: STORAGE_DEV_ROW,
      at: ":scope > div.min-w-0.flex-1 > p.truncate.text-sm, :scope > div.min-w-0.flex-1 > button.group > span:first-child",
      english: ["{name}"],
    },
  },
  // bb connect (`connect`, `zn`): a machine's group of shared ports, its
  // button, told by the machine's name and the count it shows.
  {
    place: "shared-ports",
    where: "bb connect, a machine's group of shared ports (the machine's name, the count)",
    shapes: ["{name}, {name2} shared ports"],
    holds: ["aria-label"],
    element: '[data-bb-plugin="connect"] button[aria-expanded][aria-label]',
    value: ["line", "count"],
    told: [
      { scope: '[data-bb-plugin="connect"] button[aria-expanded][aria-label]', at: ":scope > span.font-medium", english: ["{name}"] },
      { scope: '[data-bb-plugin="connect"] button[aria-expanded][aria-label]', at: ":scope > span.text-muted-foreground", english: ["{name2}"] },
    ],
  },
  // The composer's attachment chips (composer `hd`, #343): the button that
  // removes an image (beside the image's own button) or a file (in the
  // file's chip), labelled with the attachment's name. The button's own
  // class names the place: no other element of bb has it.
  {
    place: "attachment",
    where: "the composer's attachment chips, the button that removes an image or a file (the attachment's name)",
    shapes: ["Remove {name}"],
    holds: ["aria-label"],
    element: 'button[class~="group/attachment-remove-image"], button[class~="group/attachment-remove-file"]',
  },
] as const satisfies readonly LabelPlace[];

/** The places of `LABEL_PLACES`. */
export type LabelPlaceId = (typeof LABEL_PLACES)[number]["place"];

/** The places whose readers are code of their own (`NAME_PLACES`). */
type CodePlace = (typeof NAME_PLACES)[number];

/** The rows of `LABEL_PLACES` by place. */
const LABEL_ROWS: ReadonlyMap<string, readonly LabelPlace[]> = (() => {
  const rows = new Map<string, LabelPlace[]>();
  for (const row of LABEL_PLACES as readonly LabelPlace[]) rows.set(row.place, [...(rows.get(row.place) ?? []), row]);
  return rows;
})();

/** Whether `place` is a place of `LABEL_PLACES`. */
export function isLabelPlace(place: string): place is LabelPlaceId {
  return LABEL_ROWS.has(place);
}

/** The rows of a place of `LABEL_PLACES`; none for any other place. */
export function labelRows(place: string): readonly LabelPlace[] {
  return LABEL_ROWS.get(place) ?? [];
}

/**
 * The names a place shows, in the order of its hints' `{name}`, `{name2}`,
 * …: one name, or several.
 */
export type PlaceNames = string | readonly string[];

/** A name hint entry as the build emits it into src/dictionaries/<lang>.ts. */
export interface NameHintEntry {
  /** The hint with `{name}` (`{name2}`, …) where the place's names stand, normalized like a key. */
  readonly en: string;
  readonly text: string;
  readonly place: NamePlace;
}

/** A language's name hint entries, by place. */
export interface NameHintRules {
  /** How many entries there are. */
  readonly size: number;
  /**
   * The translation of `hint`, a hint of the place `place` whose name is
   * `name` (exactly as bb wrote it into the hint and the place; several
   * names for `{name}`, `{name2}`, … in turn), or `null` to leave it as bb
   * wrote it: the hint is not one of the place's entries around those
   * names. `{name}` becomes `shown`, the name as the place shows it (a
   * built-in plugin's name in the language's words); `name` by default.
   * An entry holds only with as many names as it has slots. An entry's
   * `{label}` is what the hint holds there, bb's own label, as `label`
   * translates it (as written without it); `null` from `label`: the place
   * holds no such label, and the entry does not hold. An entry without one
   * that holds goes first ("Install {name} — New" before "Install {name}
   * — {label}").
   */
  translate(
    place: NamePlace,
    hint: string,
    name: PlaceNames,
    shown?: PlaceNames,
    label?: (value: string) => string | null,
  ): string | null;
  /**
   * Whether `hint` has the words of an entry around some name, of any
   * place but those whose names the translator reads from the text
   * (`TEXT_NAMES`: `readNotice` reads a warning's message, queued-status.ts
   * a queued message's notice and wait). A hint the
   * translator gave such a translation is looked at again where bb puts it:
   * moved out of its place, it gets its English back.
   */
  fits(hint: string): boolean;
  /**
   * The rows of `LABEL_PLACES` that may hold `label` in `holder`: those of a
   * place with an entry in this language whose words stand around a value
   * in it, in the table's order. The reader (translator.ts `labelPlace`)
   * then looks for the row's element.
   */
  labelRows(label: string, holder: LabelHolder): readonly LabelPlace[];
  /** The entries, for tools that explain a translation. */
  entries(): readonly NameHintEntry[];
}

/** `MAX_STRING_LENGTH` of translate.ts (a test keeps them equal): the ceiling of every template. */
export const MAX_NAME_HINT_LENGTH = 240;

const SLOT = "{name}";
/**
 * bb's own label that a hint holds after a name, the one `{label}` an entry
 * may have: "Install <plugin> — 41 installs", "<plugin> installed — Built
 * in". The place gives the names, so the label is what the hint holds
 * between the words around it; it is translated like a template's
 * `{label}` (patterns.ts), by the caller.
 */
const LABEL_SLOT = "{label}";
const PLACEHOLDER = /\{([a-z][a-z0-9]*)\}/g;
/** A `{label}` value: one line that starts and ends with a non-space. */
const LABEL_VALUE = /^\S(?:[^\n\r]*\S)?$/;

/** The slot of the `index`-th name (0 for the first): `{name}`, `{name2}`, … */
const slotOf = (index: number): string => (index === 0 ? SLOT : `{name${index + 1}}`);

/** `names` as a list. */
const listOf = (names: PlaceNames): readonly string[] => (typeof names === "string" ? [names] : names);

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * What stands in each placeholder of an entry's English, in order: the
 * index of the name (0 for `{name}`), or `LABEL` for its `{label}`.
 */
const LABEL = -1;
const slotsOf = (en: string): number[] =>
  [...en.matchAll(PLACEHOLDER)].map((match) =>
    match[1] === "label" ? LABEL : match[1] === "name" ? 0 : Number(match[1]!.slice("name".length)) - 1,
  );

function isNamePlace(value: unknown): value is NamePlace {
  return typeof value === "string" && ((NAME_PLACES as readonly string[]).includes(value) || isLabelPlace(value));
}

/**
 * Whether every row of the table place `place` that reads `shape` takes its
 * value in the `slot`-th slot (0 for `{name}`) as one word without a space,
 * an id, a count or a size (`LabelPlace.value`).
 */
function idValue(place: NamePlace, shape: string, slot: number): boolean {
  if (!isLabelPlace(place)) return false;
  const rows = labelRows(place).filter((row) => row.shapes.includes(shape));
  return (
    rows.length > 0 &&
    rows.every((row) => {
      const kinds: readonly LabelValue[] = row.value === undefined ? ["line"] : typeof row.value === "string" ? [row.value as LabelValue] : row.value;
      const kind = kinds[Math.min(slot, kinds.length - 1)];
      return kind === "id" || kind === "count" || kind === "size";
    })
  );
}

/** How many names a hint of `place` holds at most: a table place's shapes tell it. */
function mostNames(place: NamePlace): number {
  if (!isLabelPlace(place)) return PLACE_NAMES[place];
  return Math.max(...labelRows(place).flatMap((row) => row.shapes.map((shape) => slotsOf(shape).filter((slot) => slot !== LABEL).length)));
}

/** The place in words, for the review sheets and `bb i18n translate`. */
export function describePlace(place: NamePlace): string {
  if (isLabelPlace(place)) return [...new Set(labelRows(place).map((row) => row.where))].join("; ");
  switch (place as CodePlace) {
    case "thread":
      return "the link over a thread's row in the sidebar";
    case "group":
      return (
        "the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button " +
        "and a project group's touch sheet"
      );
    case "machine":
      return "a machine's row in Settings → Machines, and its settings page";
    case "project":
      return "a project's row in Settings → Projects with the handle that reorders it, and its settings page";
    case "folder":
      return "a folder's row on a project's settings page";
    case "checkout":
      return "the menu of a machine's checkout on a project's settings page (the machine's name)";
    case "plugin":
      return "the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running";
    case "terminal":
      return "the machine a terminal starts on: a new tab's \"Start terminal\" and a file preview's header";
    case "warm-worktrees":
      return (
        "a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes " +
        "(the project's name first, then the machine's, the folder's last)"
      );
    case "usage-machine":
      return (
        "the sidebar's usage panel, its machine picker's button and its tab panel " +
        "(the machine or the usage source first, then the provider), and the usage notices of a machine's state"
      );
    case "account":
      return "an account's row in the Account Pooler and the titles of its dialogs (its label)";
    case "connection":
      return "an MCP connection's row";
    case "skill":
      return "the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error";
    case "automation":
      return "an automation's row and the header of its page";
    case "csv":
      return "the table of a CSV file's preview (the file's name)";
    case "marketplace":
      return "a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name)";
    case "sortable":
      return (
        "the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: " +
        "the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, " +
        "the providers (the row's label as it shows it)"
      );
    case "provider-notice":
      return "the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name)";
    case "machine-token":
      return "the Rotate button of a machine's row in the Account Pooler's \"Machine tokens\" list (the machine's name)";
    case "panel-tab":
      return "the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it)";
    case "queued-sender":
      return "the sender of a queued message, its hint (the thread that sent it, or bb's \"Agent\")";
    case "answer-field":
      return "the answer field of an agent's question (the question's short label, the agent's)";
    case "card":
      return "the button that folds a card's body (the card's title as its toggle shows it)";
    case "host-notice":
      return "the notice at the end of a thread's timeline while its machine is disconnected (the machine's name)";
    case "menu-item":
      return "the label of a menu's item or a palette's option that names an app, a viewer or a server";
    case "tool-row":
      return "the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's \"Read on <machine>\")";
    case "notice-row":
      return "the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message)";
    case "queued-notice":
      return "a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind)";
    case "queued-wait":
      return "a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written";
    case "usage-tab":
      return "the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label)";
    case "pull-request-label":
      return (
        "GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state " +
        "(its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label"
      );
    case "update-action":
      return (
        "Settings → Updates, the screen-reader label of an action's button after bb's state and \" · \": a machine's actions, a provider's update on it, " +
        "a plugin's update (the machine, the provider, the plugin and its version, read from the label)"
      );
  }
}

/**
 * Where an entry of `place` with the English `en` is read, in words, for
 * the review sheets and `bb i18n translate`: bb's own causes of an answer
 * without the person (#410) by the sentence they end, a phone's recent
 * thread (#375, part 3) by its link, any other by its place
 * (`describePlace`).
 */
export function describeNameHint(place: NamePlace, en: string): string {
  // A phone's recent thread with a row's status (#375, part 3).
  if (place === "thread" && en === "Open {name} — {label}") {
    return "a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written)";
  }
  if (!holdsNoName(place, en)) return describePlace(place);
  const sentence = [...SENTENCE_CAUSES].find(([, causes]) => causes.includes(en))![0];
  return `bb's own cause at the end of a warning's detail "${sentence}", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause)`;
}

/**
 * Whether an entry of `place` may have no `{name}`: only bb's own causes
 * of an answer without the person (#410, `UNANSWERED_CAUSES`), which read
 * the cause in a `notice-row` sentence's slot, never a place's text.
 */
export function holdsNoName(place: unknown, en: string): boolean {
  return place === "notice-row" && UNANSWERED_CAUSES.has(en);
}

/**
 * Checks one entry of `patterns.json` that has a `place` field and returns
 * it as the build emits it; throws with `where` on the first problem. `en`
 * and `text` come normalized and trimmed by the caller.
 */
export function checkNameHintEntry(
  { en, text, place }: { readonly en: string; readonly text: string; readonly place: unknown },
  where: string,
): NameHintEntry {
  if (!isNamePlace(place)) {
    throw new Error(`${where}: "${en}": place must be one of ${NAME_PLACES.join(", ")}`);
  }
  if (en.includes("|")) throw new Error(`${where}: "${en}": a name hint has one English spelling`);
  const all = [...en.matchAll(PLACEHOLDER)].map((match) => match[0]);
  // At most one `{label}`, apart from the names: the names are the place's,
  // so the label is what is left between the words around it.
  const labels = all.filter((slot) => slot === LABEL_SLOT).length;
  if (labels > 1) throw new Error(`${where}: "${en}": a name hint has at most one ${LABEL_SLOT}`);
  const slots = all.filter((slot) => slot !== LABEL_SLOT);
  const most = mostNames(place);
  // A table place reads its own shapes only (`LABEL_PLACES`): an entry of
  // another shape would never hold there.
  if (isLabelPlace(place) && !labelRows(place).some((row) => row.shapes.includes(en))) {
    throw new Error(`${where}: "${en}": place ${place} reads only ${labelRows(place).flatMap((row) => row.shapes).map((shape) => `"${shape}"`).join(", ")}`);
  }
  if (isLabelPlace(place) && labels > 0) throw new Error(`${where}: "${en}": a label of place ${place} has no ${LABEL_SLOT}`);
  const expected = slots.map((_, index) => slotOf(index));
  // In the English the names come in bb's order: `{name}`, then `{name2}`, …
  // (none only in bb's own causes, `holdsNoName`).
  if ((slots.length === 0 && !holdsNoName(place, en)) || slots.length > most || slots.join() !== expected.join()) {
    throw new Error(
      most === 1
        ? `${where}: "${en}": a name hint has exactly one placeholder, ${SLOT}`
        : `${where}: "${en}": a name hint of ${place} has ${SLOT}, then up to ${slotOf(most - 1)}, each once`,
    );
  }
  if (!/[A-Za-z]{2}/.test(en.replace(PLACEHOLDER, ""))) {
    throw new Error(`${where}: "${en}": a name hint needs English words around ${SLOT}`);
  }
  // Words between two names tell where one ends: "Pool {name} {name2}"
  // could split "Pool A B C" two ways. Where the page gives the first name
  // (`ADJACENT_NAMES`), something between them is enough, a space.
  // Where the names are read from the hint itself (`TEXT_NAMES`), a mark
  // of bb's between them is enough ("{name} → {name2}"), and so it is in a
  // table place beside a value that is one word (`id`, `count`), a mark
  // with a space: "{name} ({name2}) stopped working.", "Open {name}:
  // {name2}", "{name}, {name2} shared ports" split one way, that value
  // holds no space (#375, part 3).
  const between = (next: number): RegExp =>
    ADJACENT_NAMES.has(place)
      ? /\S|^ $/
      : TEXT_NAMES.has(place)
        ? /\S/
        : idValue(place, en, next) || idValue(place, en, next - 1)
          ? /^(?=[\s\S]*\S)(?=[\s\S]*\s)/
          : /[A-Za-z]{2}/;
  const named = en.replace(LABEL_SLOT, "\u0000");
  if (
    named
      .split(PLACEHOLDER)
      .some((piece, index, parts) => index % 2 === 0 && index > 0 && index < parts.length - 1 && !between(index / 2).test(piece))
  ) {
    throw new Error(`${where}: "${en}": two names without English words between them`);
  }
  // The label stands apart from a name: something of bb's between them
  // (" — "), so the hint never reads a name's end as the label's start.
  if (labels === 1 && /\{name\d*\}\{label\}|\{label\}\{name\d*\}/.test(en)) {
    throw new Error(`${where}: "${en}": ${LABEL_SLOT} right beside a name`);
  }
  if (en.length > MAX_NAME_HINT_LENGTH) {
    throw new Error(`${where}: "${en}" is longer than ${MAX_NAME_HINT_LENGTH} characters`);
  }
  if (text.length === 0) {
    throw new Error(`${where}: "${en}" has no translation; leave the entry out to keep the hint English`);
  }
  if (text.includes("|")) throw new Error(`${where}: "${en}": a name hint has no plural forms`);
  const used = [...text.matchAll(PLACEHOLDER)].map((match) => match[0]);
  const usedNames = used.filter((slot) => slot !== LABEL_SLOT);
  if (usedNames.length !== slots.length || [...usedNames].sort().join() !== [...expected].sort().join()) {
    throw new Error(
      slots.length === 1
        ? `${where}: "${en}": the translation must hold ${SLOT} exactly once, the place's name`
        : `${where}: "${en}": the translation must hold ${expected.join(", ")} exactly once each, the place's names`,
    );
  }
  if (used.length - usedNames.length !== labels) {
    throw new Error(
      labels === 1
        ? `${where}: "${en}": the translation must hold ${LABEL_SLOT} exactly once, bb's label`
        : `${where}: "${en}": a translation holds ${LABEL_SLOT} only where the English has it`,
    );
  }
  return { en, text, place };
}

/**
 * Groups a language's entries by place. `null` when there are none, so the
 * translator takes no extra step. Throws on the same place and English twice.
 */
export function compileNameHints(entries: readonly NameHintEntry[]): NameHintRules | null {
  if (entries.length === 0) return null;
  /**
   * The words between the slots (`pieces`, one more than the slots), what
   * stands in each slot (`slots`: the name's index, 0 for `{name}`, or
   * `LABEL`), how many names (`names`), and the translation; `fits` reads
   * the pieces (`holdsPieces`).
   */
  type Shape = {
    readonly pieces: readonly string[];
    readonly slots: readonly number[];
    readonly names: number;
    readonly text: string;
  };
  const byPlace = new Map<NamePlace, Shape[]>();
  const seen = new Set<string>();
  for (const entry of entries) {
    const key = `${entry.place}\u0000${entry.en}`;
    if (seen.has(key)) throw new Error(`"${entry.en}" is listed twice for place ${entry.place}`);
    seen.add(key);
    const pieces = entry.en.split(PLACEHOLDER).filter((_, index) => index % 2 === 0);
    const slots = slotsOf(entry.en);
    const shapes = byPlace.get(entry.place) ?? [];
    shapes.push({ pieces, slots, names: slots.filter((slot) => slot !== LABEL).length, text: entry.text });
    byPlace.set(entry.place, shapes);
  }
  // An entry without a `{label}` goes first: it spells the whole hint.
  for (const shapes of byPlace.values()) shapes.sort((left, right) => Number(left.slots.includes(LABEL)) - Number(right.slots.includes(LABEL)));
  // The prefilter of the places whose names the page gives: a warning's
  // or an error's message is read by `readNotice`, a queued message's
  // notice and wait by bb's shapes (translator.ts `queuedText`), never
  // through `fits`.
  const all = [...byPlace.entries()].flatMap(([place, shapes]) => (TEXT_NAMES.has(place) ? [] : shapes));
  // The table's rows by what holds their label, each with the words of its
  // shapes this language has an entry of.
  const labelCandidates = new Map<LabelHolder, { readonly row: LabelPlace; readonly pieces: readonly (readonly string[])[] }[]>();
  for (const row of LABEL_PLACES as readonly LabelPlace[]) {
    const given = new Set(entries.filter((entry) => entry.place === row.place).map((entry) => entry.en));
    const pieces = row.shapes.filter((shape) => given.has(shape)).map((shape) => shape.split(PLACEHOLDER).filter((_, index) => index % 2 === 0));
    if (pieces.length === 0) continue;
    for (const holder of row.holds) labelCandidates.set(holder, [...(labelCandidates.get(holder) ?? []), { row, pieces }]);
  }
  return {
    size: entries.length,
    entries: () => entries,
    translate(place, hint, name, shown = name, label = (value) => value) {
      const names = listOf(name);
      const shownNames = listOf(shown);
      if (shownNames.length !== names.length) return null;
      if ([...names, ...shownNames].some((value) => value.trim().length === 0)) return null;
      // The hint is the entry's English with the names in their places, as
      // bb builds it: no split to guess ("Open Open" of a thread titled
      // "Open"; a title that ends in "(unsubmitted draft)"; a project named
      // "QA warm worktrees on Atlas"). A `{label}` is what is left between
      // the words before it and after it.
      let found: string | null = null;
      let labelled = false;
      for (const shape of byPlace.get(place) ?? []) {
        if (shape.names !== names.length) continue;
        const hasLabel = shape.slots.includes(LABEL);
        // An entry without a label that holds goes before every one with.
        if (found !== null && hasLabel && !labelled) break;
        let before = shape.pieces[0]!;
        let after: string | null = null;
        shape.slots.forEach((slot, index) => {
          const piece = shape.pieces[index + 1]!;
          if (slot === LABEL) {
            after = piece;
          } else if (after === null) {
            before += names[slot]! + piece;
          } else {
            after += names[slot]! + piece;
          }
        });
        let value: string | null = null;
        if (after === null) {
          if (before !== hint) continue;
        } else {
          const rest: string = after;
          if (hint.length - before.length - rest.length < 1 || !hint.startsWith(before) || !hint.endsWith(rest)) continue;
          value = hint.slice(before.length, hint.length - rest.length);
          if (!LABEL_VALUE.test(value) || value.length > MAX_NAME_HINT_LENGTH) continue;
        }
        const translated = value === null ? null : label(value);
        if (value !== null && translated === null) continue;
        const output = shape.text.replace(PLACEHOLDER, (whole, slot: string) => {
          if (slot === "label") return translated ?? whole;
          const index = slot === "name" ? 0 : Number(slot.slice("name".length)) - 1;
          return shownNames[index] ?? whole;
        });
        if (found !== null && found !== output) return null;
        found = output;
        labelled = hasLabel;
      }
      return found;
    },
    fits: (hint) => all.some((shape) => holdsPieces(shape.pieces, hint)),
    labelRows: (label, holder) =>
      (labelCandidates.get(holder) ?? []).filter((candidate) => candidate.pieces.some((pieces) => holdsPieces(pieces, label))).map(
        (candidate) => candidate.row,
      ),
  };
}

/**
 * Whether `hint` reads as `pieces` with at least one character in each slot
 * between them: the first piece starts it, the last ends it, the others
 * come in order. Each middle piece is taken where it first fits, which
 * leaves the most room after it, so one pass decides (a regex of
 * `[\s\S]+` slots backtracks over long texts, and every text and hint is
 * looked at).
 */
function holdsPieces(pieces: readonly string[], hint: string): boolean {
  const first = pieces[0]!;
  const last = pieces[pieces.length - 1]!;
  if (!hint.startsWith(first) || !hint.endsWith(last)) return false;
  let at = first.length;
  for (let index = 1; index < pieces.length - 1; index += 1) {
    const found = hint.indexOf(pieces[index]!, at + 1);
    if (found < 0) return false;
    at = found + pieces[index]!.length;
  }
  return hint.length - last.length >= at + 1;
}

/**
 * Every reading of `hint` in the slots of `en` (`namesIn`): where two
 * names stand side by side (`ADJACENT_NAMES`), only the page tells where
 * one ends ("Server Claude Code usage": "Server" and "Claude Code", or
 * "Server Claude" and "Code"). In the order of `namesIn`'s reading, the
 * first slot taking the most. A place of adjacent names has two, so the
 * readings are as many as the places the words between them fit (`bb
 * i18n translate` lists the first few and counts the rest).
 */
export function readingsIn(en: string, hint: string, rules: SlotRules = [], most = Infinity): readonly (readonly string[])[] {
  const pieces = en.split(PLACEHOLDER).filter((_, index) => index % 2 === 0);
  const slots = slotsOf(en);
  if (!holdsPieces(pieces, hint)) return [];
  const readings: string[][] = [];
  const end = hint.length - pieces[pieces.length - 1]!.length;
  const ruleAt = (position: number) => (slots[position] === LABEL ? undefined : rules[slots[position]!]);
  const takes = (position: number, value: string) => ruleAt(position)?.pattern?.test(value) ?? true;
  const walk = (index: number, at: number, values: string[]) => {
    if (readings.length >= most) return;
    if (index === pieces.length - 1) {
      if (end - at < 1) return;
      const last = hint.slice(at, end);
      if (!takes(values.length, last)) return;
      const all = [...values, last];
      const names: string[] = [];
      slots.forEach((slot, position) => {
        if (slot !== LABEL) names[slot] = all[position]!;
      });
      readings.push(names);
      return;
    }
    const piece = pieces[index]!;
    const rule = ruleAt(values.length);
    let starts: number[];
    if (rule?.reads !== undefined) {
      // A value read straight from the hint (digits): the next piece stands
      // right after it, or this way ends.
      rule.reads.lastIndex = at;
      const read = rule.reads.exec(hint);
      const after = read === null ? -1 : at + read[0].length;
      starts = after > at && after <= end && hint.startsWith(piece, after) ? [after] : [];
    } else {
      starts = [];
      for (let found = hint.indexOf(piece, at + 1); found >= 0 && found <= end; found = hint.indexOf(piece, found + 1)) {
        starts.push(found);
        if (rule?.first === true) break;
      }
      starts.reverse();
    }
    for (const start of starts) {
      if (readings.length >= most) return;
      const value = hint.slice(at, start);
      if (takes(values.length, value)) walk(index + 1, start + piece.length, [...values, value]);
    }
  };
  walk(1, pieces[0]!.length, []);
  return readings;
}

/**
 * What a slot of an entry takes (`readingsIn`), by the slot's index
 * (`{name}` 0, `{name2}` 1, …): a value that matches `pattern`; `reads`, a
 * sticky expression, reads the value straight from the hint (digits), the
 * next piece right after it; `first`: the value ends where the next piece
 * first stands (a command line before bb's words, which never hold them).
 */
export interface SlotRule {
  readonly pattern?: RegExp;
  readonly reads?: RegExp;
  readonly first?: boolean;
}
export type SlotRules = readonly (SlotRule | undefined)[];

/**
 * Codex's progress of a reconnect as bb shows it as an error row's title
 * (#380, thread-view `reconnectProgressPattern`, spaces and all), and the
 * `notice-row` entry that reads it, its two counts as the names.
 */
const RECONNECT_PROGRESS = /^Reconnecting\.\.\.\s+(\d+)\/(\d+)$/u;
export const RECONNECT_ENTRY = "Reconnecting... {name}/{name2}";

/**
 * The entries of `notice-row` by the row bb shows their sentence in (#380,
 * #385): an error's (`ERROR_NOTICES`: the server's reconnect progress,
 * the host daemon's system errors, Claude Code's and ACP's errors), a
 * warning's (`WARNING_NOTICES`: the server's model fallback, the provider
 * plugins' warnings) or a diagnostic event's (`DIAGNOSTIC_NOTICES`: the
 * server's "Unhandled <provider> event"). An entry in none reads a
 * warning's and an error's. So a warning's file named like an error's
 * sentence ("Prompt blocked by a UserPromptSubmit hook: demo.png was not
 * shown to the model") is read by the warning's entry.
 */
const ERROR_NOTICES: ReadonlySet<string> = new Set([
  RECONNECT_ENTRY,
  "Prompt blocked by a UserPromptSubmit hook: {name}",
  "Failed to leave Plan mode: {name}",
  // The host daemon (`daemon-bundle.mjs`): a provider's process that
  // exited, and a turn that did not start (the long one bb shows as the
  // body of a "System error").
  'Provider "{name}" exited unexpectedly with code {name2}',
  'Provider "{name}" exited unexpectedly with signal {name2}',
  'Provider "{name}" exited unexpectedly with unknown status',
  "The provider failed to start the turn after its request timed out: {name}",
  "The provider accepted a turn but did not start it within {name}s. The request may be stalled; stopping the thread interrupts it.",
  // ACP's agent that exited (`emitSessionError`): its command line, its
  // exit code, the tail of what it wrote to stderr.
  'ACP agent "{name}" exited unexpectedly',
  'ACP agent "{name}" exited unexpectedly (code {name2})',
  'ACP agent "{name}" exited unexpectedly: {name2}',
  'ACP agent "{name}" exited unexpectedly (code {name2}): {name3}',
  // The server's errors that bb shows as the body of a "System error",
  // over 80 characters: a turn that did not start in time, a server's move.
  "The provider did not start the turn within {name} minutes, so bb stopped it. Send a message to try again.",
  "The server is moving to {name}, so this turn was stopped. Continue with a new turn after the move.",
  // bb harness's run that failed (`outcomeOf`, its run's failure).
  "Model {name} is not available",
  "The run ended without an answer ({name})",
  "The agent's storage failed and could not be reopened: {name}",
  "The host stopped while the model was answering, on attempt {name}",
  "The host stopped while the deferred answer was fetched, on attempt {name}",
  "The generation was interrupted once in its {name} phase",
  "The generation was interrupted {name} times in a row in its {name2} phase",
  "Model response ended with stop reason {name}",
  // Claude Code's result that failed and its API's retry (a provider
  // error's detail, the title where bb knows no category).
  "Claude Code result failed: {name}",
  "Claude Code API retry {name}/{name2} after {name3}ms: {name4}",
]);
const WARNING_NOTICES: ReadonlySet<string> = new Set([
  "Model fallback: {name} \u2192 {name2}",
  "{name} was denied automatically",
  'MCP server "{name}" needs you to sign in again',
  "The agent did not apply {name}",
  "{name} could not restore the previous session; continuing in a fresh session without in-agent history.",
  "{name} was not shown to the model",
  // ACP's launch of an agent (`resolveAgentLaunchArgs`) and its read of
  // the workspace's MCP servers (`readWorkspaceMcpServers`, the file
  // always `<folder>/.mcp.json`).
  'Model "{name}" has no {name2} reasoning variant; launching it at its default effort.',
  'Reasoning level "{name}" is not supported by this ACP agent\'s launch flag; launching it at its default effort.',
  "Cannot read {name}.mcp.json: {name2}",
  "Ignored {name}.mcp.json: {name2}",
  'Skipped MCP server "{name}" from {name2}: name is reserved by bb',
  'Skipped MCP server "{name}" from {name2}: unsupported configuration',
  'Skipped MCP server "{name}" from {name2}: the agent does not advertise http MCP support',
  'Skipped MCP server "{name}" from {name2}: the agent does not advertise sse MCP support',
  'Skipped MCP server "{name}" from {name2}: environment variable {name3} is not set',
]);
const DIAGNOSTIC_NOTICES: ReadonlySet<string> = new Set(["Unhandled {name} event"]);

/**
 * bb's answer to an agent's question it could not put to the person, as
 * all four provider plugins write the detail of their warning "bb answered
 * the agent without you" (ACP, Claude Code, Codex, Pi: `causeText`): with
 * bb's error ("an error") or the answer's value as JSON (`ANSWER_VALUE`),
 * and why, the cause's detail last. bb 0.52 withdraws a question only for
 * ACP, with one reason of its own, and answers there with an error: that
 * sentence, and the one whose cause has no value, are exact entries of
 * bb's details (translator.ts `WARNING_DETAILS`).
 */
const UNANSWERED_DETAILS: readonly string[] = [
  "bb answered the agent with {name} because it could not show the question: {name2}.",
  "bb answered the agent with an error because it could not show the question: {name}.",
  "bb answered the agent with {name} because it stopped waiting for your answer: {name2}.",
  "bb answered the agent with an error because it stopped waiting for your answer: {name}.",
  "bb answered the agent with {name} because it could not read the answer it received.",
  "bb answered the agent with {name} because your answer did not fit the question: {name2}.",
  "bb answered the agent with an error because your answer did not fit the question: {name}.",
];

/**
 * bb's own causes in the last slot of an answer without the person (#410):
 * the texts the provider plugins of bb 0.52 write whole as the detail of a
 * cause (`causeText`), a literal or one around a value from a closed set or
 * an agent's identifier, by the sentence they end: the kind of cause and
 * the answer bb gave for it, as each plugin gives them.
 *
 * - With an error, "it could not show the question": ACP's question while
 *   bb compacts, the reasons of `planAcpElicitation` and its dialect's
 *   question it could not read; Claude Code's invalid `AskUserQuestion` and
 *   `ExitPlanMode` input; Codex's request it could not read and the errors
 *   its decoding throws whole (`decodeCodexInteractiveRequest`: a secret
 *   input, an approval without a command or decisions).
 * - With Pi's "cancelled", "it could not show the question": the request's
 *   check (`firstIssue`) where it fails on a check of bb's own words (a
 *   select without options, a blank title).
 * - With an error, "your answer did not fit the question": ACP's answer to a
 *   confirmation or a form field, the permission it offered no option for
 *   (`respondPermission`: allow once, allow for session, deny); Claude
 *   Code's and Codex's answers their bridges could not turn into the
 *   provider's (`buildMcpElicitationResult`, its form check
 *   `validateMcpFormContent` where it finds only a field not asked for; its
 *   "Form values must contain only …" comes after a check of the same
 *   values, `d6`, and never reaches a warning,
 *   `resolveClaudeGrantedPermissions`, `requireGrantedPermissions`,
 *   `buildCodexUserQuestionResponse`). bb's server checks an answer of its
 *   own forms before (`validatePendingInteractionResolution`), so most of
 *   these reach a warning only through a plugin's answer.
 * - With Pi's "cancelled", "your answer did not fit the question": its
 *   answer to a dialog (`resolveExtensionUiResponseFields`: a confirm needs
 *   yes or no, `a ${method} dialog needs text` for its three other
 *   methods, an option not offered).
 *
 * Every other cause is the provider's or free and stays as written: a
 * runtime error's message (bb stopped waiting for the answer), a message
 * bb wraps around another error's ("Invalid Codex MCP elicitation
 * envelope: …"), Zod's issues and a form validator's errors of a field
 * ("name: This field is required"), and
 * the bridges' assertions no request of theirs reaches ("tool_use approval
 * subjects are not produced by the Codex bridge"). A cause of one sentence
 * in another (with another answer, or of another kind) stays as written
 * too. Their entries (`notice-row`, most without a slot) read only that
 * slot (`translateNotice`), never a message of their own.
 */
const SHOWN_WITH_ERROR: readonly string[] = [
  "the agent asked while bb was compacting the conversation",
  "the request was malformed",
  'bb does not offer the "{name}" elicitation mode',
  'bb cannot show the field "{name}"',
  "bb shows at most {name} questions and this form has {name2}",
  "the form could not be shown",
  "bb could not read the agent's {name} request",
  "the AskUserQuestion input is invalid",
  "the ExitPlanMode input is invalid",
  "bb could not read the {name} request",
  "Codex secret user input is not supported by the BB question form",
  "Command approval request did not include a command subject",
  "Command approval requests must include at least one available decision",
  "Command approval request did not include provider-neutral decisions",
  "Approval request did not include decisions compatible with the requested permissions",
];
const SHOWN_WITH_VALUE: readonly string[] = [
  "select requests require a non-empty options list",
  "title: Extension UI title cannot be blank",
];
const FIT_WITH_ERROR: readonly string[] = [
  "the answer was neither Accept nor Decline",
  'the answer to "{name}" does not fit that field',
  "the agent offered no option for allow once",
  "the agent offered no option for allow for session",
  "the agent offered no option for deny",
  "Form acceptance requires the requested form values",
  "URL acceptance does not include form values",
  "Unsupported elicitations can only be declined or cancelled",
  "The response contains fields that were not requested",
  "Session approval resolution must include granted permissions",
  "Permission grant approval must include granted permissions",
  "Missing answer for user question '{name}'",
  "Unknown selected option '{name}' for user question '{name2}'",
  "Answer for user question '{name}' is empty",
];
const FIT_WITH_VALUE: readonly string[] = [
  "a confirm dialog needs yes or no",
  "a select dialog needs text",
  "a input dialog needs text",
  "a editor dialog needs text",
  "the answer is not one of the dialog's options",
];
/** The causes each sentence of `UNANSWERED_DETAILS` with a cause reads in its last slot, by the sentence. */
const SENTENCE_CAUSES: ReadonlyMap<string, readonly string[]> = new Map([
  ["bb answered the agent with an error because it could not show the question: {name}.", SHOWN_WITH_ERROR],
  ["bb answered the agent with {name} because it could not show the question: {name2}.", SHOWN_WITH_VALUE],
  ["bb answered the agent with an error because your answer did not fit the question: {name}.", FIT_WITH_ERROR],
  ["bb answered the agent with {name} because your answer did not fit the question: {name2}.", FIT_WITH_VALUE],
]);
/** Every one of bb's causes (`SENTENCE_CAUSES`). */
const UNANSWERED_CAUSES: ReadonlySet<string> = new Set([...SENTENCE_CAUSES.values()].flat());

/**
 * The entries of `notice-row` that read only the body of a row (#394, bb
 * 0.52 thread-detail `QU`: the detail whole, read by translator.ts
 * `rowDetail`), and nothing else reads there:
 *
 * - a warning's (`WARNING_BODY_NOTICES`): the provider plugins' details
 *   around a provider's values: ACP's stop reason it does not know, Codex's
 *   MCP sign-in, Claude Code's model fallback, bb's answer without the
 *   person (`UNANSWERED_DETAILS`), bb harness's pictures not shown;
 * - an operation's (`OPERATION_BODY_NOTICES`): the server's messages of a
 *   `system/operation` (the environment directory, the folders missing on
 *   a machine) and its watchdog's detail.
 */
const WARNING_BODY_NOTICES: ReadonlySet<string> = new Set([
  "Stop reason: {name}",
  "Run codex mcp login {name} on the machine running this thread, then send a message.",
  "Switched from {name} to {name2}.",
  ...UNANSWERED_DETAILS,
  "A message shows the model at most {name} pictures.",
  "{name} cannot see pictures. It was told a picture was attached.",
  "It is {name}; the most a picture can be is {name2}.",
  "It is {name}; the most a picture can be is {name2}. The model was told of it as a file.",
  "bb could not read it: {name}",
]);
const OPERATION_BODY_NOTICES: ReadonlySet<string> = new Set([
  "Updated environment directory to {name}",
  "{name}. The agent can't use this until it exists.",
  "{name}. The agent can't use this until they exist.",
  "No provider activity for {name}s after {name2}",
]);
/**
 * The entries of `notice-row` that read only a line of a thread's setup
 * body (#418, translator.ts `setupBodyText`): bb's steps of a thread's
 * setup around a value (bb 0.52): the server's and the host daemon's
 * folder and branch (`buildCwdBranchEntries`, the daemon's), the Worktree
 * plugin's own steps of a warm worktree
 * (`report.step`) and those its host reports (a fetch, a worktree, a
 * branch, the files `.worktreeinclude` names), the Modal plugin's image
 * and the project checkout's branch (its host's `tn`). A failed step of
 * an environment provider's host never reaches the thread
 * (`reportHostProgress`).
 */
const SETUP_BODY_NOTICES: ReadonlySet<string> = new Set([
  "Using folder: {name}",
  "Using branch: {name}",
  "Using branch: {name} ({name2})",
  "Using a warm worktree at {name} ({name2})",
  "Using a warm worktree at the last fetched {name} ({name2}); it may be out of date",
  "Moved the warm worktree from {name} to {name2}; setup runs again",
  "Moved the warm worktree of {name} from {name2} to {name3}; its setup runs again",
  "Skipped {name}: it is no longer one of this project's folders",
  "Fetching {name}",
  "Fetched {name}",
  "Using the last fetched {name} ({name2}); it may be out of date",
  "Copied {name} file(s) from .worktreeinclude",
  "Worktree at {name}",
  "Created branch {name}",
  "Building the {name} Modal image (first launch)\u2026",
  "Preparing the {name} Modal image\u2026",
  "Using the {name} Modal image\u2026",
  "Waiting to create branch {name}",
  "Ready to create branch {name}",
  "Creating branch {name}",
  "Waiting to switch to branch {name}",
  "Ready to switch to branch {name}",
  "Switching to branch {name}",
  "Switched to branch {name}",
  "Already on branch {name}",
]);
/**
 * The words each entry of a setup body starts with (`SETUP_BODY_NOTICES`,
 * up to its first value): a line that starts with none is no such step,
 * and no entry is tried on it (translator.ts `setupStep`).
 */
export const SETUP_BODY_LEADS: readonly string[] = [...new Set([...SETUP_BODY_NOTICES].map((en) => en.slice(0, en.indexOf("{"))))];
/** The first word of each of them (`SETUP_BODY_LEADS`): a line whose first word is none is tried by none (one `Set` lookup). */
export const SETUP_BODY_FIRST_WORDS: ReadonlySet<string> = new Set(SETUP_BODY_LEADS.map((lead) => lead.slice(0, lead.indexOf(" "))));

/**
 * What the slots of some `notice-row` entries take (`readNotice`,
 * `SlotRules`): a number where bb writes one (an exit code, seconds,
 * minutes, an attempt, a retry's counts and its delay; only an exit code
 * has a sign), a model as bb harness names it ("<provider>/<model>"), a
 * provider's id, an ACP agent's command line up to bb's words after it
 * (so a message nested in the stderr stays the stderr's). A reading that
 * puts other words there ("1): boom (code 2") is none.
 */
const DIGITS: SlotRule = { pattern: /^\d+$/, reads: /\d+/y };
const EXIT_CODE: SlotRule = { pattern: /^-?\d+$/, reads: /-?\d+/y };
const ACP_COMMAND: SlotRule = { pattern: /^(?!.*" exited unexpectedly)[^\n]+$/, first: true };
const PROVIDER_ID: SlotRule = { pattern: /^[^"\s]+$/, first: true };
const MODEL_REF: SlotRule = { pattern: /^[^\s/]+\/\S+$/ };
/** A value on one line (#394). */
const ONE_LINE: SlotRule = { pattern: /^[^\n\r\u2028\u2029]+$/ };
/**
 * The answer's value bb's provider plugins give an agent without the
 * person, as JSON (#394): Claude Code's and Codex's "cancel" where the
 * person's answer was a cancel (bb stopped waiting for it, or could not
 * read it), Pi's "cancelled" for every cause (`PI_ANSWER`).
 */
const ANSWER_VALUE: SlotRule = { pattern: /^"(?:cancel|cancelled)"$/ };
const PI_ANSWER: SlotRule = { pattern: /^"cancelled"$/ };
/**
 * A picture's size where bb harness tells it is too large (`sizeText` of
 * more than its 3538944 bytes: "4.2 MB", "3.5 MB").
 */
const PICTURE_SIZE: SlotRule = { pattern: /^\d+\.\d MB$/ };
/** An event's type as bb's server names it ("item/agentMessage/delta"). */
const EVENT_TYPE: SlotRule = { pattern: /^[\w./-]+$/ };
/**
 * A request's method as an agent's protocol names it, a path of at least
 * two parts (#410: ACP's "_x.ai/ask_user_question", Codex's
 * "item/tool/requestUserInput"), so Codex's "bb could not read the {name}
 * request" never reads ACP's "the agent's <method>" nor a word.
 */
const METHOD: SlotRule = { pattern: /^[\w.-]+(?:\/[\w.-]+)+$/ };
/**
 * A thread's setup (#418): a git branch as bb writes it, without
 * whitespace (git allows none in a ref), so "main (abc1234)" is no branch;
 * a commit as bb shortens it (`slice(0, 7)`).
 */
const BRANCH: SlotRule = { pattern: /^\S+$/ };
/**
 * The branch the Worktree plugin's host fetches (`resolveRemoteBaseBranch`:
 * a remote's name, "/", a branch), so "Fetching dependencies…" in the
 * setup's output is no fetch of bb's.
 */
const REMOTE_BRANCH: SlotRule = { pattern: /^[^\s/]+\/\S+$/ };
const COMMIT: SlotRule = { pattern: /^[0-9a-f]{7}$/ };
/** A commit as git abbreviates it (`git rev-parse --short`: at least four, as many as it takes). */
const ABBREVIATED_COMMIT: SlotRule = { pattern: /^[0-9a-f]{4,40}$/ };
const NOTICE_SLOTS: ReadonlyMap<string, SlotRules> = new Map<string, SlotRules>([
  ['Provider "{name}" exited unexpectedly with code {name2}', [PROVIDER_ID, EXIT_CODE]],
  ['Provider "{name}" exited unexpectedly with signal {name2}', [PROVIDER_ID]],
  ['Provider "{name}" exited unexpectedly with unknown status', [PROVIDER_ID]],
  ['ACP agent "{name}" exited unexpectedly', [ACP_COMMAND]],
  ['ACP agent "{name}" exited unexpectedly (code {name2})', [ACP_COMMAND, EXIT_CODE]],
  ['ACP agent "{name}" exited unexpectedly: {name2}', [ACP_COMMAND]],
  ['ACP agent "{name}" exited unexpectedly (code {name2}): {name3}', [ACP_COMMAND, EXIT_CODE]],
  ["The provider accepted a turn but did not start it within {name}s. The request may be stalled; stopping the thread interrupts it.", [DIGITS]],
  ["The provider did not start the turn within {name} minutes, so bb stopped it. Send a message to try again.", [DIGITS]],
  ["Model {name} is not available", [MODEL_REF]],
  ["The host stopped while the model was answering, on attempt {name}", [DIGITS]],
  ["The host stopped while the deferred answer was fetched, on attempt {name}", [DIGITS]],
  ["The generation was interrupted {name} times in a row in its {name2} phase", [DIGITS]],
  ["Claude Code API retry {name}/{name2} after {name3}ms: {name4}", [DIGITS, DIGITS, DIGITS]],
  // The bodies' entries (#394): bb's numbers digits only, a picture's size
  // as bb harness writes it, an answer's value as the plugins write it, the
  // cause after "bb answered the agent … because …:" as it comes, any other
  // value on one line, so a provider's notice of several lines (a
  // configuration warning's summary and details) is none.
  ["Stop reason: {name}", [ONE_LINE]],
  ["Run codex mcp login {name} on the machine running this thread, then send a message.", [ONE_LINE]],
  ["Switched from {name} to {name2}.", [ONE_LINE, ONE_LINE]],
  // The cause's detail after its colon may hold lines (Codex's envelope
  // error with Zod's issues as JSON): bb's words before it tell the row.
  ["bb answered the agent with {name} because it could not show the question: {name2}.", [PI_ANSWER]],
  ["bb answered the agent with {name} because it stopped waiting for your answer: {name2}.", [ANSWER_VALUE]],
  ["bb answered the agent with {name} because it could not read the answer it received.", [ANSWER_VALUE]],
  ["bb answered the agent with {name} because your answer did not fit the question: {name2}.", [PI_ANSWER]],
  ["A message shows the model at most {name} pictures.", [DIGITS]],
  ["{name} cannot see pictures. It was told a picture was attached.", [ONE_LINE]],
  ["It is {name}; the most a picture can be is {name2}.", [PICTURE_SIZE, PICTURE_SIZE]],
  ["It is {name}; the most a picture can be is {name2}. The model was told of it as a file.", [PICTURE_SIZE, PICTURE_SIZE]],
  ["bb could not read it: {name}", [ONE_LINE]],
  ["Updated environment directory to {name}", [ONE_LINE]],
  ["{name}. The agent can't use this until it exists.", [ONE_LINE]],
  ["{name}. The agent can't use this until they exist.", [ONE_LINE]],
  ["No provider activity for {name}s after {name2}", [DIGITS, EVENT_TYPE]],
  // bb's causes with a value (#410): a field's name, a mode, a question's
  // id and an option as the agent or bb wrote them, on one line; bb's
  // counts digits; a method by its shape.
  ['bb does not offer the "{name}" elicitation mode', [ONE_LINE]],
  ['bb cannot show the field "{name}"', [ONE_LINE]],
  ["bb shows at most {name} questions and this form has {name2}", [DIGITS, DIGITS]],
  ["bb could not read the agent's {name} request", [METHOD]],
  ["bb could not read the {name} request", [METHOD]],
  ['the answer to "{name}" does not fit that field', [ONE_LINE]],
  ["Missing answer for user question '{name}'", [ONE_LINE]],
  ["Unknown selected option '{name}' for user question '{name2}'", [ONE_LINE, ONE_LINE]],
  ["Answer for user question '{name}' is empty", [ONE_LINE]],
  // A thread's setup (#418): a branch without whitespace, a commit as bb
  // shortens it, a count digits, any other value (a path, a provider's or
  // an image's name) on one line.
  ["Using folder: {name}", [ONE_LINE]],
  ["Using branch: {name}", [BRANCH]],
  ["Using branch: {name} ({name2})", [BRANCH, COMMIT]],
  ["Using a warm worktree at {name} ({name2})", [BRANCH, COMMIT]],
  ["Using a warm worktree at the last fetched {name} ({name2}); it may be out of date", [BRANCH, COMMIT]],
  ["Moved the warm worktree from {name} to {name2}; setup runs again", [COMMIT, COMMIT]],
  ["Moved the warm worktree of {name} from {name2} to {name3}; its setup runs again", [ONE_LINE, COMMIT, COMMIT]],
  ["Skipped {name}: it is no longer one of this project's folders", [ONE_LINE]],
  ["Fetching {name}", [REMOTE_BRANCH]],
  ["Fetched {name}", [REMOTE_BRANCH]],
  ["Using the last fetched {name} ({name2}); it may be out of date", [REMOTE_BRANCH, ABBREVIATED_COMMIT]],
  ["Copied {name} file(s) from .worktreeinclude", [DIGITS]],
  ["Worktree at {name}", [ONE_LINE]],
  ["Created branch {name}", [BRANCH]],
  ["Building the {name} Modal image (first launch)\u2026", [ONE_LINE]],
  ["Preparing the {name} Modal image\u2026", [ONE_LINE]],
  ["Using the {name} Modal image\u2026", [ONE_LINE]],
  ["Waiting to create branch {name}", [BRANCH]],
  ["Ready to create branch {name}", [BRANCH]],
  ["Creating branch {name}", [BRANCH]],
  ["Waiting to switch to branch {name}", [BRANCH]],
  ["Ready to switch to branch {name}", [BRANCH]],
  ["Switching to branch {name}", [BRANCH]],
  ["Switched to branch {name}", [BRANCH]],
  ["Already on branch {name}", [BRANCH]],
]);

/** The row a warning's, an error's or a diagnostic event's message stands in (`readNotice`). */
export type NoticeRow = "warning" | "error" | "diagnostic";

/**
 * The body of a warning's or an operation's row, its detail whole (#394,
 * `WARNING_BODY_NOTICES`, `OPERATION_BODY_NOTICES`), or a line of a
 * thread's setup body (#418, `SETUP_BODY_NOTICES`).
 */
export type NoticeBody = "warning-body" | "operation-body" | "setup-body";

/** The entries that read only a body (`NoticeBody`), by the body. */
const BODY_NOTICES: ReadonlyMap<NoticeBody | NoticeRow, ReadonlySet<string>> = new Map([
  ["warning-body", WARNING_BODY_NOTICES],
  ["operation-body", OPERATION_BODY_NOTICES],
  ["setup-body", SETUP_BODY_NOTICES],
]);
/** Every entry that reads only a body (`BODY_NOTICES`). */
const ONLY_IN_BODIES: ReadonlySet<string> = new Set([...BODY_NOTICES.values()].flatMap((entries) => [...entries]));

/**
 * Whether the entry `en` of `notice-row` reads a message in `row`
 * (`ERROR_NOTICES`, `WARNING_NOTICES`, `DIAGNOSTIC_NOTICES`); any row
 * without one. A diagnostic row reads its own entries only, and so does a
 * warning's and an operation's body (`BODY_NOTICES`), whose entries read
 * nowhere else. bb's causes of an answer without the person
 * (`UNANSWERED_CAUSES`) read no message: only the cause in a sentence's
 * slot (`translateNotice`).
 */
function readsIn(en: string, row: NoticeRow | NoticeBody | undefined): boolean {
  if (UNANSWERED_CAUSES.has(en)) return false;
  if (row === undefined) return true;
  const body = BODY_NOTICES.get(row);
  if (body !== undefined) return body.has(en);
  if (ONLY_IN_BODIES.has(en)) return false;
  if (row === "diagnostic") return DIAGNOSTIC_NOTICES.has(en);
  if (DIAGNOSTIC_NOTICES.has(en)) return false;
  return row === "error" ? !WARNING_NOTICES.has(en) : !ERROR_NOTICES.has(en);
}

/** A message as the entries of `notice-row` read it (`readNotice`). */
export interface NoticeReading {
  /** The entry's English. */
  readonly en: string;
  /** The message as the entry spells it, the names in their places (a reconnect's spaces as one). */
  readonly hint: string;
  /** The provider's values in the entry's slots, as the message holds them. */
  readonly names: readonly string[];
}

/**
 * How the entries of `notice-row` (`entries`, a language's, any place
 * left out) read `message`, a warning's or an error's message in the
 * timeline (#380), its names read from the message itself (`TEXT_NAMES`):
 * Codex's reconnect progress by bb's own pattern, its counts digits only;
 * any other by the entry whose words split the message one way
 * (`readingsIn`), and of several the one with the most words of its own
 * ("Prompt blocked by a UserPromptSubmit hook: {name}" before "{name} was
 * denied automatically" in "Prompt blocked by a UserPromptSubmit hook:
 * Bash was denied automatically": the hook's reason is the provider's).
 * `row`, where the page tells it, leaves out the entries of the other rows
 * (`ERROR_NOTICES`, `WARNING_NOTICES`, `DIAGNOSTIC_NOTICES`). `null` where
 * none reads it, or two read it with as many words; in a warning's or an
 * operation's body (#394), where two read it at all.
 */
export function readNotice(entries: readonly NameHintEntry[], message: string, row?: NoticeRow | NoticeBody): NoticeReading | null {
  const progress = RECONNECT_PROGRESS.exec(message);
  if (progress !== null && readsIn(RECONNECT_ENTRY, row)) {
    const names = [progress[1]!, progress[2]!];
    return entries.some((entry) => entry.place === "notice-row" && entry.en === RECONNECT_ENTRY)
      ? { en: RECONNECT_ENTRY, hint: `Reconnecting... ${names[0]}/${names[1]}`, names }
      : null;
  }
  let best: NoticeReading | null = null;
  let bestWords = -1;
  let tied = false;
  // In a body, two entries that read the message tell no one way: each
  // puts the other's words into a free value of its own ("Updated
  // environment directory to /work/a. The agent can't use this until it
  // exists." of a path that ends so, #394), and the message stays as
  // written.
  const one = row !== undefined && BODY_NOTICES.has(row);
  let reading = 0;
  for (const entry of entries) {
    if (entry.place !== "notice-row" || entry.en === RECONNECT_ENTRY || !readsIn(entry.en, row)) continue;
    // Two readings are enough to know there is no one way.
    const readings = readingsIn(entry.en, message, NOTICE_SLOTS.get(entry.en), 2);
    if (readings.length !== 1) continue;
    reading += 1;
    if (one && reading > 1) return null;
    const words = entry.en.replace(PLACEHOLDER, "").length;
    if (words < bestWords) continue;
    tied = words === bestWords;
    if (!tied) {
      best = { en: entry.en, hint: message, names: readings[0]! };
      bestWords = words;
    }
  }
  return tied ? null : best;
}

/**
 * The translation of `reading`, a message as the entries of `notice-row`
 * read it (`readNotice`), by `rules` (a language's), `entries` its
 * `notice-row` entries: the provider's values as written, but for bb's own
 * cause of an answer without the person (#410): where the sentence names
 * a kind of cause (`SENTENCE_CAUSES`), its last value is read by the causes
 * of that kind only, an entry without a slot by its words exactly, one
 * with by one reading of its words (`NOTICE_SLOTS`), and shown in the
 * language's words; read by none, or by two, it stays as written. `null`
 * where no entry translates the message.
 */
export function translateNotice(rules: NameHintRules, entries: readonly NameHintEntry[], reading: NoticeReading): string | null {
  const causes = SENTENCE_CAUSES.get(reading.en);
  const last = reading.names.length - 1;
  const cause = causes === undefined ? null : causeText(rules, entries, causes, reading.names[last]!);
  const shown = cause === null ? reading.names : reading.names.map((name, index) => (index === last ? cause : name));
  return rules.translate("notice-row", reading.hint, reading.names, shown);
}

/**
 * bb's causes around a name ACP takes from the agent's request as it is,
 * also empty or blank (`planAcpElicitation`: a field it cannot show, a
 * mode it does not offer): `bb cannot show the field ""`. Such a name is
 * read here (`blankName`), as no other entry reads one.
 */
const BLANK_NAMES: ReadonlySet<string> = new Set(['bb does not offer the "{name}" elicitation mode', 'bb cannot show the field "{name}"']);
/** What stands for a blank name while the entry is looked up (a character of the private use area, never in an entry). */
const BLANK_STAND_IN = "\uE000";

/** The blank name `cause` holds in the slot of `en` (`BLANK_NAMES`), or `null`. */
function blankName(en: string, cause: string): string | null {
  const [before, after] = en.split("{name}") as [string, string];
  if (cause.length < before.length + after.length || !cause.startsWith(before) || !cause.endsWith(after)) return null;
  const name = cause.slice(before.length, cause.length - after.length);
  return /^[^\S\n\r\u2028\u2029]*$/.test(name) ? name : null;
}

/** bb's causes that `entries` (a language's) have an entry for, once per list of entries. */
const knownCauses = new WeakMap<readonly NameHintEntry[], ReadonlySet<string>>();
function causesOf(entries: readonly NameHintEntry[]): ReadonlySet<string> {
  let known = knownCauses.get(entries);
  if (known === undefined) {
    known = new Set(entries.flatMap((entry) => (entry.place === "notice-row" && UNANSWERED_CAUSES.has(entry.en) ? [entry.en] : [])));
    knownCauses.set(entries, known);
  }
  return known;
}

/** `cause`, the value in a sentence's last slot, in the language's words by one of `causes` (`translateNotice`); `null` to keep it as written. */
function causeText(rules: NameHintRules, entries: readonly NameHintEntry[], causes: readonly string[], cause: string): string | null {
  const known = causesOf(entries);
  let found: { readonly en: string; readonly names: readonly string[]; readonly blank: string | null } | null = null;
  for (const en of causes) {
    if (!known.has(en)) continue;
    const blank = BLANK_NAMES.has(en) ? blankName(en, cause) : null;
    const readings =
      blank !== null ? [[blank]] : en.includes("{") ? readingsIn(en, cause, NOTICE_SLOTS.get(en), 2) : en === cause ? [[]] : [];
    if (readings.length === 0) continue;
    if (readings.length > 1 || found !== null) return null;
    found = { en, names: readings[0]!, blank };
  }
  if (found === null) return null;
  if (found.blank === null) return rules.translate("notice-row", cause, found.names);
  // A blank name holds in no entry's slot: the entry is looked up with a
  // stand-in, which the translation then gives back as the name.
  const blank = found.blank;
  const output = rules.translate("notice-row", found.en.replace("{name}", BLANK_STAND_IN), [BLANK_STAND_IN]);
  return output === null ? null : output.replace(BLANK_STAND_IN, () => blank);
}

/**
 * The names `hint` holds in the slots of `en`, an entry's English, as one
 * reading of it: each slot takes as much as it can, the last the least.
 * For tools that explain a translation without the page (`bb i18n
 * translate`); in bb the place gives its names. `null` when the hint does
 * not have the entry's words.
 */
export function namesIn(en: string, hint: string): readonly string[] | null {
  const pieces = en.split(PLACEHOLDER).filter((_, index) => index % 2 === 0);
  const slots = slotsOf(en);
  const found = new RegExp(`^${pieces.map(escapeRegExp).join("([\\s\\S]+)")}$`).exec(hint);
  if (found === null) return null;
  const names: string[] = [];
  slots.forEach((slot, index) => {
    if (slot !== LABEL) names[slot] = found[index + 1]!;
  });
  return names;
}

/**
 * What a value read from a label of `LABEL_PLACES` may be (`LabelValue`):
 * one line; a version ("1.4.0", "v2.0.0-beta.1", "2026.12.1+build.7"); a
 * date or a time as the browser writes it, one line with the year's four
 * digits (of any script) and no longer than any locale writes one; an id,
 * one word without a space; a count, ASCII digits only; a release, a
 * version or a commit's 7 hex digits; a time without the year, one line
 * with a digit (of any script), as long as a date at most.
 */
const VERSION = /^v?\d+(?:\.\d+)+(?:[-+][0-9A-Za-z.+-]+)?$/;
const LABEL_VALUES: Readonly<Record<LabelValue, SlotRule>> = {
  line: ONE_LINE,
  version: { pattern: VERSION },
  date: { pattern: /^(?=[^\n\r\u2028\u2029]*\p{Nd}{4})[^\n\r\u2028\u2029]{1,64}$/u },
  id: { pattern: /^\S+$/u },
  count: { pattern: /^\d+$/ },
  release: { pattern: new RegExp(`${VERSION.source}|^[0-9a-f]{7}$`) },
  time: { pattern: /^(?=[^\n\r\u2028\u2029]*\p{Nd})[^\n\r\u2028\u2029]{1,64}$/u },
  size: { pattern: /^\d+(?:\.\d)?$/ },
};

/** A label of a table place as its row reads it (`readLabel`). */
export interface LabelReading {
  /** The shape that reads it, an entry's English. */
  readonly shape: string;
  /** The values in the shape's slots, as the label holds them. */
  readonly names: readonly string[];
}

/**
 * How `row` reads `label`, a label of its place: the one shape whose words
 * split the label one way, each value of the row's kind (`LABEL_VALUES`).
 * `null` where none reads it, a shape splits it two ways, or two shapes
 * read it ("A is not running: B is incompatible", part 3): bb's words then
 * do not tell which value is whose, and the label stays English. Shapes
 * that one value would let read the same label ("Configure {name}" and
 * "Configure {name}.") belong in rows of their own, each with what tells
 * it.
 */
export function readLabel(row: LabelPlace, label: string): LabelReading | null {
  const kinds: readonly LabelValue[] = row.value === undefined ? ["line"] : typeof row.value === "string" ? [row.value as LabelValue] : row.value;
  const rules = [0, 1, 2].map((slot) => LABEL_VALUES[kinds[Math.min(slot, kinds.length - 1)]!]);
  let found: LabelReading | null = null;
  for (const shape of row.shapes) {
    const readings = readingsIn(shape, label, rules, 2);
    if (readings.length > 1 || (readings.length === 1 && found !== null)) return null;
    if (readings.length === 1) found = { shape, names: readings[0]! };
  }
  return found;
}

/**
 * Whether `text`, bb's English beside a label of a table place, is
 * `english`, one of a row's `told` (`LabelTold`): `{name}`, `{name2}` the
 * label's own values, exactly as it holds them, `{}` any text of one line.
 */
export function toldHolds(english: string, names: readonly string[], text: string): boolean {
  let pattern = "";
  for (const part of english.split(/(\{name\d*\}|\{\})/)) {
    if (part === "{}") pattern += "[^\\n\\r\\u2028\\u2029]+";
    else if (/^\{name\d*\}$/.test(part)) {
      const index = part === "{name}" ? 0 : Number(part.slice("{name".length, -1)) - 1;
      const name = names[index];
      if (name === undefined) return false;
      pattern += escapeRegExp(name);
    } else pattern += escapeRegExp(part);
  }
  return new RegExp(`^${pattern}$`, "u").test(text);
}
