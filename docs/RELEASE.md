# Updating the translations for a new bb release

This is the runbook an agent follows when bb publishes a new version. The
daily automation (`tools/release-watch.mjs`, see "Automation" below) starts a
thread with a prompt like "bb X.Y.Z is out … follow docs/RELEASE.md". The
thread works on its own and ends with a pull request and a notification; the
maintainer only reviews and merges.

This runbook updates the languages that exist. Adding a language is a
separate pull request that follows the checklist "Adding a language" in
[README.md](../README.md#adding-a-language); it also adds the language to the
per-language lines below.

`X.Y.Z` below is the new bb version, `$PREV` the one in
`dict/source/meta.json` before the update. Pass `X.Y.Z` explicitly to every
command: `latest` on npm can move while you work.

## 0. Prepare

1. Read `AGENTS.md`, `dict/ru/GLOSSARY.md` and `dict/de/GLOSSARY.md`. The
   glossaries are binding.
2. Rename the branch before the first commit:
   `git branch -m release/bb-X.Y.Z`.
3. `npm ci`.
4. Make a scratch directory for the todo lists and use it in every step
   (`$TMPDIR` may be unset):

   ```sh
   WORK=$(mktemp -d)
   ```

## 1. Take the new strings

```sh
npm run strings -- --version X.Y.Z --write
git diff --stat dict/source/
```

The snapshot diff is the list of strings bb added or removed. Keep removed
strings in the dictionaries: users on older bb versions still see them.

The same run rewrites `dict/source/bb-lines.jsonl`, the lines bb splits
into pieces (#474, README "Strings of a bb release"). `src/split-lines.test.ts`
then fails on a new line whose piece of `dict/exclude.json` stays English
while the rest of it is translated, «Продолжить использовать 1.2.0 and
check again …». Give such a line a row in every language (the value as a
fixed slot), or context entries where the value is one of bb's own labels;
leave the whole line English where a language's word order cannot place
the value. A line the test cannot render as bb does (a value bb formats,
branches that never come together) goes into its `READ_ELSEWHERE` with the
reason and the test that reads it on bb's markup.

bb's label templates are listed apart, in `dict/source/bb-templates.jsonl`
(#198): the template literals with a value in them that pass the filters
of a string, each by its shape, every `${…}` written `{}` (`` `${n}
processors` `` is `{} processors`), with where bb has it and as what. The
command prints the templates the release added and removed, and the diff
of that file shows them next to the strings. It then checks every template
against the languages' templates (`patterns.json` with its name hints,
`titles.json`, the pieces of `rows.json`; a `{n}`, `{name}`, `{label}` or
`{list}` stands for any `{}`, and a `{}` right after a letter also for a
plural ending or nothing, `thread{}` for "thread" or "threads") and against
`dict/source/templates-excluded.json`, and warns about each template that
has neither, ranked by tier:

```text
warning: 2 of bb's templates have no template in any language and no exclusion. …
  tier 2  "{} processors"  (plugin:concurrency-limit/app; meta)
```

Look each one up in the bundle. One of tiers 1–3 that bb shows gets a template
(`patterns.json`) or, where bb builds a sentence of several text nodes, a
row (`rows.json`) in every language (step 2; the minified code does not say
whether a value is a number, a name or one of bb's labels, so choose the
placeholder there). Then run the check again: the same check runs in `npm
run dict`, on the committed snapshot. Only what still warns goes into a
group of `templates-excluded.json`, with the reason: a template that never
reaches the screen, or that is translated in a way the check does not see
(an exact entry for each value bb puts in, code that reads bb's markup).
A tier 4 template, of a developer plugin, gets no template in any language
(step 2, #160): exclude it right away, with that reason.
The warning is gone when each template has one or the other. It also
warns about an exclusion that a template covers now or that this bb no
longer has; remove those from the list. `npm test` fails on each of these
warnings (`tools/snapshot.test.mjs`, "gives each of bb's templates a
template in a language or an exclusion with its reason", #273): once the
snapshot of a new release is written, the tests stay red until every new
template is translated or excluded with its reason, so do it before the
pull request. There is no group to park a template in without looking at
it: every group says why its templates have no template of their own.

The chunks of the syntax highlighters and of the diff library's worker
pool (`LIBRARY_CHUNK` in `tools/extract-strings.mjs`: Shiki, its regular
expression engines, Highlights, @pierre/diffs' worker pool) are skipped
like other vendor code (#274), and so are those of @pierre/diffs' React
components (`plugin-pierre-runtime`, `FileDiff`) and of Markdown's HTML
parser (`markdown-html`, #355). When such a library's errors show up among
the tier 1 strings or templates under a chunk's new name, add the name to
`LIBRARY_CHUNK`. If bb ever shows a label from one of these chunks (a
code theme's name in a picker), read that chunk again instead.

`PLUGIN_CAPTIONS` in `src/plugin-names.ts` lists bb's titles that stand next
to a plugin's name (the install and update notices, the banner of plugins
that are not running); a test checks those without a number against the
snapshot of strings, and the banner's "{n} plugins aren’t running" against
the templates (`{} plugins aren’t running` must stay among the templates
of `ToolsView` in `bb-templates.jsonl`; the warning above alone would miss
a new wording that another place of bb already has, such as "{n} plugins
are not running"). When it fails, find the new wording in bb's bundle and
put it in place of the old caption; to keep the old one for older bb
versions, give it an exception in that test.

The usage windows of Settings → Usage are not in the snapshot either: the
server of the built-in `provider-usage` plugin names a window by its kind
("Five-hour limit", "Daily limit", "Weekly limit", "Weekly · <model>") in a
map the extractor does not read, and its settings chunk builds "{n}% used"
and the reset times ("Resets in 2 hr 33 min", "Resets <date>") from
template literals (in `bb-templates.jsonl`: a reworded one is a new
template there). The built-in `provider-acp` names an ACP agent's
windows by period the same way ("Daily usage", "Weekly usage", "Monthly
usage"). They are entries by hand (`core.json`, `patterns.json`, #178). At
every bb update, look at `normalizeUsageMeasurement` in
`provider-usage/dist/server.js`, at the period map next to "Plan usage" in
`provider-acp/dist/server.js` and at the reset and percentage strings in
the chunks of `provider-usage`, and follow a change in the entries.

The usage panel in the sidebar has entries of its own (`"place":
"usage-window"` in `patterns.json`, #193), read by bb's markup and wording
in `provider-usage/dist/app.js`, which no strings diff shows either. At
every bb update, compare in that file the short window names and the time
left (the helpers that turn "Five-hour limit" into "5h" and a reset into
"2h 33m" or "now"), a window's button (its `title` "<window> · <reset>",
its `aria-label` "<window>: <usage>. <reset>", the texts in its first
span, the expanded line "<reset> · <cost>") and the account's section
(`h3` and the plan's badge after it, the e-mail's `p[title]`, the
section's `aria-label`: `ACCOUNT_NAME_SELECTOR`, #203, the provider tabs'
`aria-label` and `title`: `USAGE_PROVIDER_TAB_SELECTOR`, told from "All
accounts" by `w-7`, also the card of
Settings → Usage in the plugin's settings chunk, its `h3` and the
`p.truncate` after it, and what each can hold: an account's label, its
e-mail, a provider's name and nothing of bb's) with
`src/usage-panel-dom.test.ts`, `src/accounts-commits-csv.test.ts`,
`USAGE_PANEL_SELECTOR` and its neighbours in `src/translate.ts` and the
lists in `src/usage-panel.ts`; also the Account Pooler's
`usageWindowLabel` ("<n> day limit", "<n> hour limit") in
`account-pool/dist/server.js`. A new window name, reset form or
separator leaves a hint English (the panel keeps what it cannot read);
follow it in the lists and the entries. The live check opens the panel
(#206, a disclosure of the main sidebar's footer, its chart button) on the
home screen (`home-usage`) and in the phone's drawer (`drawer-usage`):
without agent threads (CI) on the source bb picks, the Account Pooler's
empty state; with them on this machine, whose providers' accounts it must
show, with their windows where a provider reports them (their short names
and the time left are counted in their spans; the log says how many).
A hint is an attribute, which the check does not read: for the hints, open
the panel by hand on the throwaway bb of a local run (`--keep`) in a few
languages, then stop that bb and remove its directory as the run printed.

The settings page of a plugin names it in the window title ("Provider
usage · Settings", `SettingsPageTitlePublisher` in `index-*.js`); bb 0.52
sends `/settings/usage` to `/settings/plugins/bb--provider-usage` before
that title is set. A new alias that keeps its own address with a plugin's
name in the title needs its own entry in `titles.json` (#192).

The translator finds a plugin's name in these places by bb's markup
(`inPluginSlot` in `src/translator.ts`), which no strings diff shows: a
renamed test id or a new wrapper leaves the snapshot as it was. So at every
bb update, compare these four components in the new bundle with the markup
in `src/plugin-name-surfaces.test.ts` and follow a change in both:

- the app toast (`index-*.js`): `data-testid="app-toast-title"` and
  `"app-toast-description"` in separate branches, and within four levels
  above the description an element that holds it and exactly one title
  (three levels in bb 0.52);
- `NotificationCenterPanel-*.js`: `li[data-testid="notification-row"]`, its
  body with the title, the description and the time;
- the install dialog in `ToolsView-*.js`: the row of the entry's icon
  (`data-catalog-entry-icon-glyph`), its `displayName` and its `entryId`,
  and the entry's `source` right after that row (`builtin:…` for bb's own);
- the banner in `ToolsView-*.js`: `section > h2` with the title, each
  `li > div > p` (name, condition) and the button labelled
  `View details for <name>`.

The same goes for two places where only bb's markup and labels tell a name
apart, with the markup in their tests:

- the machine a terminal starts on (`src/machine-picker.test.ts`):
  `TerminalHostSelector-*.js` still labels its picker `Machine`, and in
  `thread-and-compose-*.js` the OptionDisplay (`data-option-display`, the
  label for screen readers, then `data-promptbox-full-label`) and the
  select menu (the button's `aria-label` and the span with its `title`
  around the name; an item's `span.min-w-0.flex-1 > span[title]` label) are
  built as before, and no other picker or menu of bb's is labelled
  `Machine` with that markup;
- the worktree plugin's settings (`src/warm-worktrees.test.ts`,
  `server/dist/builtin-plugins/environment-git-worktree/dist/app.js`): the
  list labelled "Warm worktrees", the settings row (`ft`: its leading
  control, its title as the first span, `data-settings-control`, the nested
  `role="list"`) and the hints `${projectName} warm worktrees`, `… on
  ${hostName}` and `…: worktree of ${folder}` (`ja`, `Ua`).

The words of an agent in the timeline are told by bb's lead of each row
(`AGENT_PIECE_LEADS`, `AGENT_PIECE_AFTER` and the exceptions in
`src/agent-words.ts`, #186). Some leads are template literals
("Permission granted for this session:", "Failed to edit", "Interrupted
while editing"), which the strings' snapshot does not hold; the
templates' snapshot does (`Permission granted {}:`, `Failed to {}`,
`Interrupted while {}`), so a reworded one is a new template in step 1,
but a new piece around them is not. So at every bb update,
look at the row builders in `thread-detail-*.js` (the functions that call
`X(…, { em: true })` and the summary's verbs next to `Explored`), and
follow a new or reworded lead, a new piece of bb's own in the agent's place
and a new kind of row in `src/agent-words.ts` and
`src/timeline-pieces.test.ts`. A row of one piece is told by its icon
(#358, `src/one-piece-rows.test.ts`): check that `hW` still gives a
reasoning row `AiBrain01` and nothing else has it, that its pending title
is still `Tf(detail) ?? "Thinking…"` and its done title "Thought", that the
icons of bb's rows of an operation whose titles are bb's sentences
(`OPERATION_ROW_ICONS` in `src/translate.ts`) are still those of no work
row, that the providers still build "Running <tool>"/"Ran <tool>"
(`toolPresentation`, Codex's collab tools, ACP's `toolKindPresentation`)
with the glyphs of `TOOL_ROW_ICONS` and that a command's row still has
`Terminal`, and that the ongoing indicator (`SG`, `xG`) still is a `kL` in
`div.mt-4` with the header `min-h-7` and bb's "Thinking…" and "Working...".
A work summary's row is told by its id (#378, `src/one-piece-followups.test.ts`):
check that `Ld` still builds `<thread>:<turn>:work-summary:<id>`, that a
closed step's summary is still in the subtle tone (`uL("summary")`), and
what bb harness's rollup (`wp`, `xG`) shows in one piece. A warning's and
an error's row are told by their ids (#380): check that `op` still builds
`<thread>:op:warning:<seq>` and `…:op:deprecation:<seq>`, and
`parseErrorMessage` `<thread>:error:<seq>`; look up the titles bb builds
there (`parseOperationMessage`, `buildTimelineErrorDisplay` and its
80-character limit, the provider plugins' `provider.warning` summaries and
`provider.error` messages and details, the server's system errors) and give
a new sentence of bb's an exact entry or a `notice-row` name hint in every
language. A diagnostic event's and a generic operation's row are told by
their ids too (#385): check that `op` still builds
`…:op:provider-unhandled:<seq>`, `…:op:provider-environment:<seq>`,
`…:op:operation:<seq>` and `…:op:provider-turn-watchdog:<seq>` without an
icon (`hW`), what `threadOperationTitle` builds for the operations bb
emits (`system/operation`) and what the host daemon (`daemon-bundle.mjs`,
`system/error`) and ACP (`emitSessionError`, `resolveAgentLaunchArgs`,
`readWorkspaceMcpServers`) write there; follow a new sentence in the
entries (`ERROR_NOTICES`, `WARNING_NOTICES`, `DIAGNOSTIC_NOTICES` in
`src/name-hints.ts` tell which row reads which). An error's body is the
`pre` of `QU` in the row's card (`ROW_DETAIL_SELECTOR`): check that it
still is, and the details bb writes there (`interruptionFailureMessage`,
`buildTimelineErrorDisplay` moving a long title there). The approval card of a tool call (#379) still titles a call
without a reason with `presentation.label.pending` (`Cm`) and names the
tool in its ask (`YJ`). The child threads card (#384) still shows a
waiting child's prompt (`Fm`) in its list's row
(`button[data-child-question-row]`, `mY`) and its folded toggle, and the
child's panel (`_Y`) the title's link (`/threads/<id>`, `Oe`, the same
function as ThreadTitle's `title`) right before the prompt; if bb ever
marks the tool there, read it instead of the remembered card. The table of labels around one free value
(#375, `LABEL_PLACES` in `src/name-hints.ts`) names for each place the
element bb writes the label in and bb's own words beside it that tell the
place (`told`): look each row up in the bundle (its comment names the
function) and check that bb still writes the label there with those words,
the fixtures of `src/label-places.test.ts` in step; a label bb moved or
reworded stays English until its row follows. The places of #184 are read by markup as
well: a machine's "Projects" row (`MachineSettingsView-*.js`), the dialog
that installs bb's CLI skills (`SettingsView-*.js`, "Install bb CLI
skills") and a child thread's title above its card (`thread-detail-*.js`,
the line before "Previous question", told by its paragraph's class
`max-h-[calc(5lh+0.125rem)]`, which must stay that line's alone); compare them with
`src/unmarked-names.test.ts`.

The name hints of #195 find their places by markup too; compare these with
the fixtures of `src/name-places-plugins.test.ts` and follow a change in
both: a checkout's row nested in its machine's row on a project's settings
page (`ProjectDetailSettingsView-*.js`: `${host.name} checkout actions`,
the machine's link after its icon); the catalog's card (`ToolsView-*.js`:
the empty button `Open ${displayName} details` first, the name with its tag
in the second part, the switch in the footer) and an author's rows
(`resource-list-*.js`, `data-resource-row`); the handle right before a
project's row (`sortable-settings-rows-*.js`, `aria-roledescription`); the
Account Pooler's row (`account-pool` chunk: the handle, the button with the
label first, the menu, the details); the MCP gateway's row (`li > button`,
the name above the address); the header of a skill's page and of an
automation's page (the `skills` and `automations` chunks: one `h1` in the
header's first part, the menu `${name} actions` last, and their paths
`…/skill/<id>`, `…/registry/<id>`, `…/automations/<project>/<id>`); an
automation's row (`data-row-action`); and a machine group's touch sheet
(`thread-list`'s `mobileTitle` `${label} actions`, its menu button's
`aria-expanded`).

The name hints of #208 and #162 follow the same way; compare them with
the fixtures of `src/name-places-catalog.test.ts`: the catalog card's
install button (`ToolsView-*.js`, `Ni`: `${displayName} installed` or
`Install ${displayName}`, then ` — ` and the count's `accessibleLabel`;
while it installs `Mi`: `Cancel installing …`, `Cancelling … install`, and
the tooltips `Installing …. Click to cancel.`, `Cancelling the … install`,
`Install …` over the button), an installed plugin's card
(`${name ?? id} plugin details` over a card in `#plugins-installed-results`)
and the banner of plugins that are not running (`View details for
${name ?? id}`, the last child of a row `li` whose first child holds the
name's `p`, under the section's `h2` caption); the skills registry's card
(the skills chunk's resource card `rn`, used by the registry's `dc` only:
the empty button `View details for ${name}` first, the title in the
`span` after it, `[data-row-action]` with the fork button
`Fork ${name} into a new bb skill` and its tooltip `Fork ${name}`); and
every `Reorder ${…}` handle (`NewTabPage-*.js`,
`SidebarVisibilityCustomize-*.js`, `SidebarFooterCustomize-*.js`,
`SettingsView-*.js`, `sortable-settings-rows-*.js`: a dnd-kit handle,
`aria-roledescription="sortable"`, with the row's label in an element of
its own beside it; the footer's own icons `data-footer-icon`, the label
in a tooltip only; the thread list's customize list keys a group's row
`data-sidebar-customize-item="section:…"`, `project:…` or `machine:…`,
whose title translate.ts keeps as written), and the controls of those
rows that name the same label (#243: `Show ${…} in sidebar`, the checkbox
in a `label` of `SidebarVisibilityCustomize-*.js` and the thread list's
`my`; `Show ${…} in footer`, the switch of `SettingsView-*.js`;
`Add ${…} to footer` in a `span`, `Remove ${…} from footer` beside a
footer icon, `SidebarFooterCustomize-*.js`: each a child or a grandchild
of the handle's row). A new handle, a new install
state or another tail after " — " needs an entry or a check there. The
marketplace rows (`SettingsView-*.js`: the display name as the first text
before `span.font-mono`, kept as written) and the wrapper around an
automation's switch turned off with a reason (the automations chunk's
`LifecycleSwitch`: `span[tabindex]` with `${label}. ${reason}` around the
switch; its reasons are exact keys) are read by markup too. The catalog's
count is `toLocaleString()` of the browser's locale; the skills cards'
short counts ("1.2K installs", "3.4M stars") are not: the skills plugin's
shared chunk formats them itself (`vp`: digits under a thousand, then one
decimal and "K" or "M"), and the templates `{n}K installs`, `{n}M stars`
read that form (#245). The skills plugin's other texts around a name
(#245) are read by markup: a skill's badge beside its name (`gt`, a
`span[aria-label]` alone in the span after the library row's name or the
page's `h1`; its hint `${name} is …`, the plugin part from `Cn`), the
"Included" badge's tooltip (`ra`: "Included with", the icon, then
`${xn} plugin.` or `Cn`'s text, a row of rows.json), the registry card's
byline (`rn`'s `byline`, a span in a span after the title), the
placeholder card while bb forks a skill (`_i`: `role="status"` with
"Loading " and the name as two texts), and the alert of a file that did
not load (`Failed to load ${path}.`, a `p` in `[role="alert"]`), the
path's button and link on a skill's page (`rc`: `Copy skill path: ${path}`,
`Open ${path} in a new tab`), and the plugin's tooltips around providers
(`Read by …`, a disabled menu item's `Bundled with …`: Radix's content
marked with the plugin's root). The
plugin switches of #246: an installed plugin's card names the id in its
wrapper (`data-testid="plugin-row-<id>"`) and its switch says
`${Disable|Enable} ${id}` with ` (${status}, not running)` for the
statuses `error`, `incompatible`, `missing` (`PY` in `index-*.js`); the
header of Settings → Plugins → <plugin> (a `header` with the `h1` and the
switch last, the id in the address); the first-run guide's plugin step
(`OnboardingFirstRun-*.js`, `_n`: a catalog card in
`[data-testid="onboarding"]`, "Turn on/off ${name}", "Enable ${name}");
the toast after a marketplace is added (`Added ${displayName}` with the
description `${n} plugins listed. Adding a marketplace installs
nothing.`) and the remove dialog (`Remove ${displayName}?` with its
fixed description). A new status, a new badge or another description
there needs an entry or a check. The ordinary templates of
#162 (the shortcut recorder in `SettingsView-*.js`, the sort menus in
`resource-list-*.js` and the plugins' chunks, the provider CLI notices in
`root-compose-*.js`, its builder `to`: "… update available", "… CLI not
installed" with its description that names the provider twice, "… update
needed", #244, and the update notices' descriptions with the versions,
"0.30.1; required 0.40.0+", "…; requires a newer version", "…; newer
release available", "Installed version unknown -> …", #293) are checked
like any template: a new or reworded one is a new template in step 1; grep
the bundle for the literal around the slot. The composer's notice for the
chosen provider when its CLI is missing or too old (`dl`, #294; its button
only when `to()` and `ro()` give an install action, so a live check of the
button and its "Installing…" needs a provider with one) is read by markup:
compare `fo` (title and description `p`s in a `[role="alert"]`, the
action's button in a wrapper after them) inside the `section` that the
plugin-frontend chunk's `Cv` names by the title, and `dl`'s strings
(`${name} not installed`, `${name} update required`, `ul`'s
`${Install|Update} ${name} before starting a thread.`, the button
`${Install|Update} ${name}`) with `src/provider-cli-notices.test.ts`.

The usage pickers and the Account Pooler's dialogs (#217, #209) are read
by markup and bb's labels too; compare them with
`src/usage-pickers-pooler-dialogs.test.ts` and follow a change in both: in
`provider-usage/dist/app.js` the panel's picker (the header's one
`button[aria-haspopup="menu"]`, `"Usage machine: " + displayName` on it,
the name its whole text in a `span.truncate`, bb's "Usage" while it shows
none; bb 0.43 nests the span one deeper), its items (`menuitemradio` with the
`aria-label` of the name, the `Laptop` or `Layers` icon first, the name in
`span.truncate` after it; bb 0.43 a span with a status dot first), its
`mobileTitle` "Usage source" ("Usage machine" in bb 0.43), the tab
panel's `aria-label` ("Provider usage", "<machine> usage for all
accounts", "<machine> <provider> usage", the provider read from it after
the machine), and the notice `ut` (`[role="status"]`, an icon, the
message in a span; `CloudOff` for a machine that is offline); in its settings chunk the picker
labelled "Usage source" (icon, `span.truncate`, chevron), its
`menuitem`s and its notice `Pm` (`[role="status"]`, the `Info` icon, the
message); in the `account-pool` chunk the dialogs' shell (an `h2` title
that labels a `[role="dialog"]` marked `data-bb-plugin="account-pool"`,
also a phone's drawer), the details dialog's `dl` of facts (no other
dialog of the plugin has one) and the titles `Remove ${label}?` and
`Sign in again to ${label}`. The usage notes' sentences: `${message}
Showing last update.` has an exact entry per message in `core.json` (the
server's "Usage could not be refreshed.", "Usage resources could not be
listed." and "Usage could not be collected.", the provider plugins'
messages about plan usage), so check which messages the panel shows that
way and add the new ones; `${displayName} is offline. …` is a
`usage-machine` name hint in `patterns.json`, read only in those notices
(`USAGE_NOTICE_SELECTOR`; bb 0.43's paragraph, `USAGE_NOTICE_043_SELECTOR`):
if bb ever writes a provider's message into a notice, or the offline
sentence elsewhere, follow it there. An account's note (the panel's `p`
across an account's grid, Settings → Usage's `p` under an account's `h3`
and the `p` right in the `div` after it, where `T` writes the account's
state and a provider's error; `USAGE_ACCOUNT_NOTE_SELECTOR`) and bb
0.43's paragraphs in the panel are read by an entry of the whole note
only; a new message of bb's there needs an exact entry, a template never
reads it, nor the entry without the last mark. bb's default sign-in
hints there hold the provider's name ("Sign in to <provider>, then
reload usage.", "Your <provider> session expired. …"): none has an entry
yet, and one would be an exact entry per provider. The server's two messages are not in the snapshot
(`provider-usage/dist/server.js`, #198); follow a change of their words
in the dictionaries. Neither are the Account Pooler's messages about an
account's usage (`account-pool/dist/server.js`, `registerUsageSource`,
#229): the `??` chain of "Usage could not be collected for this account.
Try refreshing usage.", `${provider} is rate-limiting usage checks for
this account.` (an exact entry each for "Anthropic" and "OpenAI", the
two values the plugin writes; a new provider there needs its own
entry), "Couldn’t check usage for this account." and "Usage has not
been observed for this account.". bb shows them as the account's state
(`usage.message`) or, after a failed refresh of an account whose last
good answer `provider-usage`'s server keeps (`fetchResource` stores an
error answer's message as the refresh error), as `refreshError` with
"Showing last update." after it (`_m`, `W`): each message has an exact
entry alone and one with that ending.
bb 0.43's panel without a machine wrote "Loading provider usage…" and
"No machines are enrolled." (#234), exact entries though no snapshot has
them. In the `account-pool` chunk, the details dialog's "Last used"
(#231) is read by its markup: the `dd` right after the `dt` "Last used"
in the facts' `dl`, one text, the relative time of `zn` ("just now",
"<n> min ago", "<n>h ago", "<n>d ago", `ACCOUNT_LAST_USED_TIME` in
`src/translator.ts`) and `` ` · ${lastUsedHostName}` `` after it;
compare it with `src/pooler-messages-last-used.test.ts` and follow a new
time form, separator or term there. The same dialog's line under each
usage window (`ll`, #241) is a row: the usage (`pl`, "42%" or "—", a fixed
slot), `` ` · ${ml(t.resetAt)}` `` or nothing, " ", "· other accounts
preferred from ", the threshold and "%", one text node each. `ml` writes
"resets in <h>h <m>m", "resets in <m>m" or "resets <date>" (the date in
the browser's format, a `{name}`), one row entry per form and one without
a reset; compare `ll` and `ml` with `src/pooler-window-line.test.ts`. A
changed split or a changed fragment leaves the line English, but a new
form of the reset can be read wrong: the date's `{name}` takes any words
after "resets " ("resets in 2h" would read «сброс: in 2h»), and where the
reset no longer starts with "resets " the entry without a reset takes it
as its fixed slot and translates the rest of the line around the English
reset. Give a new form its own entry.

The Account Pooler's account row and details dialog (#300, #306, #307, #315)
and its "Machine tokens" list (#309):
compare these helpers of the `account-pool` chunk with
`src/pooler-row-badges.test.ts`, whose fixtures copy bb 0.52's markup.
- `hl`, the state, one text node (in the row after the dot, in the dialog
  the last badge): "Ready", "Error", "Disabled", "Exhausted" with
  `` ` · ${ml(…)}` `` or nothing, "Held" with `` ` · retry at ${time}` ``
  or nothing. Exact entries for the bare states, a template per form
  ("Exhausted · resets in {n}h {n2}m", "… in {n}m", "… {name}", "Held ·
  retry at {name}", the time in the browser's format). A new state
  stays English until it gets its entry, but a new form of the reset can
  be read wrong, as in the window line above: "Exhausted · resets {name}"
  takes any words after "resets " ("Exhausted · resets in 2h" would read
  «Лимит исчерпан · сброс: in 2h»). Give a new form its own entry.
- `op`, a Codex window's label: "Weekly", "Usage limit", "Secondary
  limit", "{n} day", "{n} hour", "{n} minute" (templates).
- The row's "used" span, `["used ", zn(lastUsedAt)]`: a row entry per
  form of `zn` ("just now", "<n> min ago", "<n>h ago", "<n>d ago"). A new
  form or a changed split leaves "used " English.
- `bl`, the plan: the first `Mo` badge (`span.rounded-sm`) after the label
  and the e-mail in the row, and the first badge in the dialog
  (`ACCOUNT_PLAN_SELECTOR`). `rl`'s "Ultra", "Max" and the provider's plan
  stay as written; bb's fallbacks "API key" and "OAuth"
  (`ACCOUNT_PLAN_FALLBACKS`) are labels. A new fallback goes there; a
  badge put before the plan, or a plan moved out of the first badge,
  needs the selector changed.
- `vl`, the badge "Active" (#315): a context entry of its markup
  (`account-active`, `ACCOUNT_ACTIVE_SELECTOR`), the `span.rounded-sm`
  with `bg-foreground` right after the plan's badge. A badge put between
  the plan and "Active", or another fill, leaves the badge on bb's general
  "Active" (plural in ru, uk, es); compare with
  `src/pooler-tokens-active.test.ts`.
- The "Machine tokens" list of the pool's hub (#309): each machine's row
  (`Xr`) has the meta `` `issued ${zn(mintedAt)}` `` and
  `` `used ${zn(lastUsedAt)}` `` or "never used", one text node each
  (`span.whitespace-nowrap`). "issued just now", "used just now" and
  "never used" are exact entries, the other forms of `zn` templates
  ("issued {n} min ago", "issued {n}h ago", "issued {n}d ago", the same
  with "used"). A new form of `zn` or another verb leaves the meta
  English; compare with `src/pooler-tokens-active.test.ts`.

For every language:

```sh
npm run strings -- --version X.Y.Z --todo ru --out "$WORK/todo-ru.json"
npm run strings -- --version X.Y.Z --todo de --out "$WORK/todo-de.json"
npm run strings -- --version X.Y.Z --todo zh-CN --out "$WORK/todo-zh-CN.json"
npm run strings -- --version X.Y.Z --todo ja --out "$WORK/todo-ja.json"
npm run strings -- --version X.Y.Z --todo uk --out "$WORK/todo-uk.json"
npm run strings -- --version X.Y.Z --todo es --out "$WORK/todo-es.json"
npm run strings -- --version X.Y.Z --todo pt-BR --out "$WORK/todo-pt-BR.json"
npm run strings -- --version X.Y.Z --todo ko --out "$WORK/todo-ko.json"
npm run strings -- --version X.Y.Z --todo zh-TW --out "$WORK/todo-zh-TW.json"
```

## 2. Translate

- Translate tiers 1–3 (bb, the interface of built-in plugins, text from plugin
  servers). Tier 4, the developer plugins (Plugin API docs, Theme Preview,
  Plugin API Tester), stays English in every language on purpose (#160): it
  is not open work, so leave its strings out of the dictionaries, and its
  count in the `--todo` summary does not need to go down. A string they share
  with bb or another plugin ranks in the lower tier and is translated as
  usual. One exception: "On this page" (Theme Preview's heading) has an
  exact entry in every language, because the template "On {name}" would
  read it half-English («На this page», #55); keep it, and give a new
  language one too.
- Put the new pairs into `dict/<lang>/src/bb-X.Y.json` (one file per release;
  split into numbered files above ~400 strings). Format:
  `[{"en": "…", "ru": "…"}]`.
- Skip what is not interface text (log lines, identifiers, library errors):
  leave it out. Keep a string English on purpose with an empty translation.
- A sentence fragment that bb splits with a link or code goes to
  `dict/exclude.json`, never into a dictionary. The tests reject lowercase
  fragments.
- Follow the glossary of each language strictly, including the plugin-name
  rule and the form of address (Russian: informal «ты» or impersonal;
  German: informal „du“, lowercase; Chinese: 你, full-width punctuation, a
  space between Han and Latin text; Japanese: polite です・ます, no あなた,
  full-width punctuation, a space between Japanese and Latin text;
  Ukrainian: informal «ти» or impersonal, 2019 spelling «проєкт»,
  apostrophe ’; Spanish: informal «tú» or impersonal, neutral international
  Spanish, opening ¿ and ¡; Brazilian Portuguese: «você» or impersonal, the
  Brazilian word where Brazil and Portugal differ, “” quotes; Korean: polite
  합쇼체 sentences, -세요 instructions, noun labels, Western punctuation, no
  particle right after a placeholder; Traditional Chinese: 你, Taiwan's
  software vocabulary (never a script conversion of zh-CN: 檔案, 設定, 外掛,
  代理程式, 存放庫), full-width punctuation with 「」 quotes, a space between
  Han and Latin text). A new term that recurs goes into the
  glossary in the same pull request.
- Keep labels short: buttons, tabs and table keys have little room. German
  runs about 30 % longer than English, Spanish and Portuguese about 20–30 %; prefer the
  shorter of two correct words.
- A string that changed its English text but keeps its meaning: translate the
  new key; the old pair stays.
- A string whose right translation depends on where bb shows it ("New" over
  unread messages, "New" on a file): keep the general translation in
  `src/` or `core.json` and add an entry with its place to
  `dict/<lang>/context.json` (README, "Context-dependent translations").
  `npm run dict` warns when a context entry's key or condition is no longer
  among bb's strings: bb renamed it, and the entry needs the new English.
- Window titles (`dict/<lang>/titles.json`, README "Window title"): a
  release may rename a screen's title or move a screen to a new address.
  The live check of step 3 reads the title of each screen it opens (#110):
  report.md's "window titles left English" lists the ones that stayed as
  bb wrote them, "no entry" where no entry covers the title at its address
  (a renamed title, a moved screen), "an entry holds, not translated" where
  one does and the plugin left it. For the screens of the README's table
  the check does not open, open them in the throwaway bb of step 3 and
  compare `document.title` and the address with the table; update the
  entries of every language and the table.
- A sentence that bb renders as several pieces and that reads half English
  in the live check ("Waiting for approval" + "to run" + a command): add a
  row entry to `dict/<lang>/rows.json` of every language (README, "Sentences
  split into pieces"). `npm run dict` warns when a capitalized piece of a
  row entry is no longer among bb's strings; a changed row needs the new
  English in every language.
- A new label that bb builds from a name the user gave (a thread title, a
  section, project or branch name, the account) and whose words say so
  ("Collapse … section", "… 's GitHub avatar"): add its shape to
  `NAME_TEMPLATES` in `src/collector.ts`, so the untranslated-strings
  collection stores it as a template; without one it does not collect the
  label at all (README, "Strings seen at runtime"). A new element in which
  bb shows such a name goes into `USER_CONTENT_SELECTOR` in
  `src/translate.ts` when it holds nothing but the name, otherwise into
  `UNCOLLECTED_SELECTOR`. So does a file's or a folder's name
  (`FILE_NAME_SELECTOR`, #204): its anchors are bb's markup (a changed
  file's status icon, the thread storage's "Open <path>", the file
  search's result ids, the folder browser's `ArrowUp` and `Edit` icons,
  the file preview tab's touch gap `max-md:pointer-coarse:pl-3.5` in
  `tab-pill-*.js`), so after a release name a file "Settings" in a live
  check thread's repository and its thread storage and look at the Info
  panel, the file search and the file's preview tab; a new place that
  shows a path without bb's path component (the left-to-right marks
  around it) belongs there too, and so does a new `title` on the path
  component that is not the path (`PATH_TITLE_SELECTOR`). bb's own labels
  that the component shows in place of a path (#215) are the literal
  `displayName`s passed to it: grep every bundle for `displayName:"` next
  to `path:` (bb 0.52: "Open file" twice and "Show full diff" in the Git
  plugin's shared chunk) and keep `PATH_COMPONENT_LABELS` in
  `src/translate.ts` equal to that list; the shape is the component's
  button (`title` = the path) around its `span[dir="rtl"]`
  (`PATH_LABEL_SELECTOR`). The hover hint "open" of a recent file and a
  recent page (#212) is a context entry beside bb's arrow icon
  (`siblingIcon: "ArrowUpRight"`, `launcherRow-*.js`); a new icon there
  needs the new name in every `context.json`. A parent change's fallback
  "parent" (#213, `Dp` in `thread-detail-*.js`, after the verbs of `rf`)
  is a row entry per verb in every `rows.json`. A file the
  agent changed in a timeline row is told by the timeline's accent
  (`.text-timeline-accent`, `accent: "file"` in `thread-detail-*.js`).
  A commit's subject (#210) is anchored the same way: the commit row's dot
  `size-[7px]` in `git/dist/app.js` (no other place of bb's may use that
  size: grep the bundles), the commit chip's three `whitespace-pre` spans
  with the `font-mono` sha (`ue` in a `git/dist/chunks` chunk) and the
  Diff tab picker's `font-mono text-muted-foreground` sha (`Ca`), the
  last two keeping a subject only after a short sha
  (`COMMIT_SUBJECT_SELECTOR`, `COMMIT_SELECTOR`); and a CSV file's cells
  (#211) by the preview's `span.block.max-w-full.truncate` in
  `FilePreview-*.js` (`CSV_CELL_SELECTOR`), with bb's fallback header
  "Column <n>" (an empty `title`) left out. The Monaco editor's file list
  (#225) is anchored by its row, a `button[title]` with the classes
  `h-6` and `text-left` around the name's `span.truncate` (`It` in
  `monaco-editor/dist/app.js`, the only `"h-6 w-full"` button of that
  bundle: grep it), in `[data-bb-plugin="monaco-editor"]`
  (`MONACO_FILE_ROW_SELECTOR`). After a
  release, commit "Settings" in a live check thread's repository and
  preview a CSV file whose cells read "Done" and "Settings", and add
  `dialogs/Settings` and `dialogs/Open` next to the live check's
  `dialogs/edit-me.txt` to look at the Monaco editor's list.
- The GitHub plugin's lowercase state badges (#221) are context entries
  with the condition `markup`, their shapes `CONTEXT_MARKUP_SELECTORS` in
  `src/translate.ts`, read in `github/dist/app.js`, not in the snapshot
  (the extractor drops lowercase words): the state words of `Sl` (a pull
  request's header, the Badge `El` with its dot) and of `pl` (the list,
  `state.toLowerCase()`), the issue's menu button `bl`
  (`aria-haspopup="menu"`, dot, span, chevron), the review decision `Pl`
  ("approved"; the Badge right after `El`), and the review states of `ds`
  in Activity and Reviewers (avatar `ce`, the person's span, the state's
  span). A new state word (a new key of `Sl`, `ds` or GitHub's states)
  needs its entry in every `context.json`, a changed shape a changed
  selector. The search suggestions (`yo`: `is:`/`state:` values with the
  dot of `Te` in a plain button) must keep matching none of the shapes;
  their values are user content (`GITHUB_SUGGESTION_SELECTOR`, the span
  `min-w-0 truncate font-medium` in `fl`: grep that it is still the
  plugin's only one).
- The rest of the GitHub plugin's issue list (#235, #240), read in
  `github/dist/app.js` too: the qualifiers' hints (`Gs`, in the snapshot
  as `hint`s; context entries `markup: github-suggestion-hint`, the span
  after the value's in `fl`; a new hint that lists values keeps them
  English, and keeps about the length of bb's English, so a phone's list
  still shows the qualifier before it), the
  state button's `aria-label` in `bl` ("Change issue #${number} state,
  currently ${state.toLowerCase()}", a template per state) and the toasts
  of `po` ("#${n} closed", "#${n} reopened"), template literals: the
  state button's is in the templates' snapshot (`Change issue #{} state,
  currently {}`), the toasts are not (the filters drop a text that starts
  with `#`), so grep them: a changed wording of a toast leaves it English
  with no warning. The choices of an issue's state (`markup:
  github-issue-state-choice`) are the dot of `Te` and "Open"/"Closed" in
  the menu items of `bl` (`ee`, `role="menuitem"`) and in the
  `flex items-center gap-2` span of the select's options on an issue's
  page (`ye`). The list's column widths are the classes of `J`
  (`assignee: … w-20`, 80 px; `status: … w-24`; `updated: … w-14`): a
  changed width or a new header word wants the header measured again
  (the "Assignee" entries, `markup: github-list-header`, the spans of the
  `uppercase tracking-wider` header row, exist where the general word is
  wider than 80 px at 11 px uppercase).
- The GitHub plugin's content and the sentences around it (#253, #254,
  #257), read in `github/dist/app.js`: what it shows of GitHub is user
  content (`GITHUB_CONTENT_SELECTOR`, `GITHUB_LOGIN_TEXT_SELECTOR`), each
  anchored by a class that must stay the plugin's only one of its kind;
  grep them: `line-clamp-3` (a title in the list, `hl`), `h2` with
  `min-w-0` (the title heading `yl`, `ms`; "New issue" has none), `min-w-0
  flex-1 truncate` (the picker's title `Vl`, a check's name `Nl`, a file's
  path `_l`: no element of bb's words), the labels' Badge with
  `font-normal` in `Qt`'s `gap-1` span (the agent's badge `Yt` beside them
  must stay without `font-normal`), the avatar `ce` (`rounded-full`) before
  a login's span, `-space-x-1.5` (`gl`), the branches' `font-mono` span and
  `Il`'s `p.font-mono`, the menu items of `Cl` and `wl`
  (`role="menuitemcheckbox"`, `Cl`'s login before bb's " (you)"), the
  crumbs' `gap-1 text-xs` row (`yl`, `ms`, the repository first) and the
  picker's `@min-[32rem]/github-picker:block` span; a repository in the
  selects of `Hl` and `$l` is told by its "owner/name" form, so none of
  bb's choices there may hold a slash. The
  sync line of `Kl` (`{} repo{} · synced {}` and "never") and the toasts
  of `vl` ("Assigned to #{}", "Unassigned from #{}") are templates, the
  body's first line ("opened this issue · updated " and `Oe`'s time) and
  the checks' summary of `Nl` (`o`, "/", `e.length`, " passing", " · {}
  failing") rows, and so are the headings "Activity · " with its count
  (`yl`, `Ml`) and "Files changed · " with its count (`ms`) and the change
  summary of `ms`'s header ("· ", `c.changedFiles`, " file", "s" or "",
  #290): a changed wording or a changed split leaves them English
  (`npm run strings` lists the templates' shapes). "details ↗" (`Nl`) and
  "⚡ agent" (`Yt`, its " <n>" a text of its own) are exact keys. `Oe`'s forms ("{n}m
  ago", "{n}h ago", "{n}d ago") are `GITHUB_LIST_TIMES` in
  `src/github-list-time.ts`, and the column "Updated" (`J.updated`, `w-14
  text-right`) is `GITHUB_LIST_TIME_SELECTOR`: a new form, a changed
  width or a changed class wants the short times measured again (the
  languages whose general time is wider than the column at 12 px have
  them), and so does a changed `J.status` (`w-24`) the German state word
  „geschl.“ on the state button.
- bb's notes around a count and the right panel's tab hints are read in
  bb's bundles (how bb builds them from pieces, and its markup), not in the
  snapshot of strings (#218, #222, #224): in
  `FilePreview-*.js` the CSV note (`Te`: "Showing the first <n> rows",
  "… columns", joined with " and ") with its caps (`Ce(e,501)`, 500 rows;
  `Z=100` columns), the fallback header "Column <n>" (`Ne`) and the
  table's `aria-label` "<name> CSV preview" (the name place `csv`: a
  `table` whose hint ends in " CSV preview", `CSV_TABLE_HINT` in
  translator.ts); in `BbSourceCode-*.js` the
  long-file note (`be`: six text nodes, "Showing the first ", the count,
  " of", " ", the total, " lines."); in the Git plugin's shared chunk the
  notice "Too large to display (" + count + " changed lines)." (three
  text nodes), and (#230) the on-demand note `` `${e.toLocaleString()}
  changed lines.` `` (`Js`, one text node: the template "{n} changed
  lines."), the status note of a cut-off diff ("Showing the first ",
  `S.files.length`, " changed files. Additional changes are omitted.",
  three text nodes: a row) and the toolbar summary's `title` of a cut-off
  diff (`git-diff-toolbar-summary`, "Showing the first <n> changed
  file(s); shown slice: <i> insertion(s), <d> deletion(s)": a template
  with all eight spellings); in `monaco-editor/dist/app.js` the note under
  a cut-off file list (`be`: "Showing the first ", `t.length
  .toLocaleString()`, " entries; this project is larger.", a row; the
  cap is the server's `limit` of 10,000); in `thread-detail-*.js` the tab hint
  `` `Show ${title.toLowerCase()} panel` `` (`R$`). A changed shape
  needs the templates (`patterns.json`) or rows (`rows.json`) changed in
  every language; a count in a text node of its own stays a fixed slot.
  The ones that are one template literal ("{n} changed lines.", the
  toolbar summary's `title`, "Show {name} panel") are in
  `bb-templates.jsonl` too, so a reworded one is a new template in step 1;
  the notes bb builds from several text nodes are not.
  A new built-in tab of a thread's right panel
  (`experimental_tab({context:{kind:"thread"},availability:"fixed",…})`,
  bb 0.52: "Diff" and "Info" with the tooltip "Thread info") needs its
  exact "Show <title> panel" entry in every language; the template
  "Show {name} panel" would keep its title English.

Then:

```sh
npm run dict
npm test
npm run typecheck
npm run build
```

All must pass.

## 3. Check in a running bb

```sh
npm run livecheck -- --bb-version X.Y.Z --shots screenshots
```

It starts a throwaway bb X.Y.Z on port 39886 with its own data directory,
installs the plugin from the worktree, creates three demo agent threads
(Claude Code and Codex must be logged in) and checks every language. It needs
the network and Chrome, so run it outside the command sandbox. Never point it
at the bb you work in (ports 38886 and 38887); the tool refuses to, and
neither its browser nor the bb CLI and the throwaway bb can reach them,
not even through a redirect. The report goes to
`livecheck-report/` in the worktree (ignored by git), and the throwaway bb's
directory goes at the end of the run; with `--keep` it stays, and the run
prints how to stop the bb and remove the directory: do both when you are done
with it. The demo threads' sessions in `~/.claude` and `~/.codex` go with
the directory at the end of a normal run; with `--keep`, or after a signal,
they stay for good. The bb-app cache of `$PREV` stays while a worktree is on
it, and for 7 days after its last use (README, "Development").

For zh-CN and ja Chrome needs a CJK font; without one, Han characters and
kana render as boxes. Coverage is still right, but the screenshots are
unreadable and the clipped-label check measures boxes instead of glyphs.
Check with `fc-list :lang=zh-cn` and `fc-list :lang=ja`; if they list
nothing, install `fonts-noto-cjk` or point `FONTCONFIG_FILE` at a fontconfig
file that adds a directory with Noto Sans SC and Noto Sans JP.
CI installs `fonts-noto-cjk` in the live check job of every language: the
language menu names each language in its own script. It is the package of
the runner's Ubuntu 26.04, pinned by version and SHA-256 in
`.github/actions/cjk-font/fonts-noto-cjk.env`, kept in the Actions cache and
installed with `dpkg -i` (`.github/actions/cjk-font`): no apt, so a run needs
no package lists and, on a cache hit, no network for it (#121). The Docker
image below installs the same file (#417). A new font version is a change of
that pin, and its pull request says how the clipped labels moved.

Where Docker is available, `npm run livecheck:docker -- --bb-version X.Y.Z`
(report in `livecheck-report-docker/`) runs the same check without agent
threads in a container with Google Chrome and CI's pinned `fonts-noto-cjk`
(close to CI, not the same: fewer other fonts and the Chrome of the day the
image was built, #69), cut off from the host (see the README, "Development"). It has no port conflict with a
bare-host `npm run livecheck`, so both can run at the same time. It does not
replace the run above: only the bare-host run sees the agent-thread screens.
Where Docker is available, also run `npm run livecheck:smoke -- --bb-version
X.Y.Z`: it tests the live check tool itself on the new bb in the same
container, so that a tool broken by the release does not read as a broken
translation. CI runs it on every pull request and on `main`, and the release
job waits for it.

The throwaway bb gets bb's plugin build toolchain (esbuild and Tailwind)
before it starts, from the check's cache (#425; installed there once per
set of versions, checked before each use; CI's Actions cache, the Docker
image's own). The log says `toolchain toolchain-<versions>: seeded from …`.
For a new bb release, look for `toolchain not seeded (… its toolchain code
(fingerprint …) is not the one the seed was checked against)` in the log
(the smoke's `screen` run takes it, and the run goes on: bb downloads its
toolchain itself, as before). Then read how the new bb-app names and checks
its toolchain directory (`PLUGIN_TOOLCHAIN_PINS` and the code after it in
`server/dist/start-server.js`, up to `errorPromoting`): if a toolchain that
`tools/livecheck-toolchain.mjs` installs still passes there, add the new
fingerprint to `KNOWN_TOOLCHAIN_CODE`; if not, change the script first.
New versions alone need nothing: they are read from bb-app.

Where bb downloads it itself (no seed), a failed download of
esbuild's binary for the platform (a slow or reset connection, more likely
in a container on a busy host) is dropped by npm without an error, and
bb 0.52 takes the toolchain anyway, so the run ends in `aborted: Error: bb
plugin install failed (exit code 1): … The package "@esbuild/linux-x64" could
not be found, and is needed by esbuild …` (#347); a failed DNS lookup ends it
in `… npm error code EAI_AGAIN …`. Nothing of the plugin is wrong: run it
again.

Exit code 1 means some screen or scenario could not be checked: the report
lists it under "Not checked" and its numbers are incomplete. A run that
stopped early says so in its `aborted:` line; where a command of the setup
failed (`bb plugin install`, a project or a thread not created), that line
and every other problem end with the last lines the command wrote to stderr
(#347). Find the cause
(a port in use, or one that did not refuse or answer within 10 s on a busy
machine, a provider not logged in, a page that did not load (only
that one: the next route opens in a fresh page, #85), the first-run guide or
a dialog covering a screen; a select's route that did not load again
leaves the steps after it on that route not checked) and run again. A covered screen
is never scored: its labels are not the screen's. If a provider cannot be used at all, run with `--no-threads` and say so
in the pull request. Exit code 1 with no new report means the report could
not be written (a full disk): the log says so. The log also says why the
throwaway bb's directory stayed, if it did.

Read `report.md`, then look at `report.json` and the screenshots. Each
language has two rows: the desktop layout (`ru`) and the compact phone layout
of the bb mobile apps (`ru@390`, screenshots `<screen>@390.png`, including the
drawer, its usage panel and a thread's long-press menu; the desktop rows
have the usage panel on the home screen, `home-usage`, #206). Both follow
the same rules:

- **Clipped labels**: shorten the translation and run the check again. A
  label counts as clipped only where its English text would have fitted,
  measured on a copy of the page's part around it with bb's English in
  every text the plugin translated, the pieces of a line beside it too
  (#356, #383; the page itself is never written, the plugin keeps its
  translations). A label in the top layer (a modal `<dialog>`, an open
  popover) has no copy and its cut translation counts; bb 0.52 has none
  there. The
  page header of the phone layout is not checked for clipping: bb cuts its
  breadcrumb with an ellipsis by design. Nor, in any layout, are two labels
  of a plugin's details: its panel tab's title (whole in its tooltip) and
  its category link, which bb lets give way first (`UNCLIPPED_SELECTOR`,
  #363). report.md gives a label's width and the width its text needs
  ("40px, needs 80px"); one cut by its height, a line clamp, gets its
  height and the height its text needs ("40px high, needs 60px"), since
  its widths are the same, and both where its width cuts it too (#382).
  bb's status in a queued message's row is measured like any label
  (#352): the check queues two scheduled messages on a thread of its own
  (#393, the screens `queue` and `queue-open`) and measures each of bb's
  statuses of a waiting message in the first row (`queue-statuses`, one
  cut there names the status's translation; the scheduled ones beside the
  countdown). A status beside a sender (another agent's message, which
  the check cannot queue) has less room: up to 40% of the line goes to the
  sender, so a status there is no longer than its English where it can be
  (#399, measured by hand at 390px). A skills.sh description in the skills
  registry is no label of bb's: the plugin keeps it English as written
  and the check neither scores nor measures it (#391, README "A skill's
  description in the registry"). One that shows up as English left or
  clipped on `extensions_skills` means bb changed the card's markup:
  check `SKILL_REGISTRY_DESCRIPTION_SELECTOR` (src/translate.ts) against
  the skills plugin's resource card.
- **Clipped labels in child elements**: the same for a label whose words
  sit in a child element of the element that cuts it (#72): a plugin
  card's description `<p class="line-clamp-2"><span>…</span></p>`, a
  `truncate` button around a `<span>`. The element that cuts it is
  measured the same way, where it holds at most three texts (a container
  that clips a list is no label), and not where
  all its translations lie in elements inside it measured already. Listed
  apart in report.md and `clippedNested` of report.json; CI fails on them
  like on clipped labels (`--fail-on-nested`, #442). Every description of
  the plugin catalog is measured this way too, also those on cards no
  screen shows (#448): on `/extensions/plugins` and its installed view, in
  each layout, each of bb's marketplace descriptions of the snapshot
  (`where` "marketplace" in `dict/source/bb-app.jsonl`) goes into a copy of
  a card's description beside it, one card per width the screen shows
  (297 px at 1500, 334 px at 1100, 332 px with the phone's 14 px type in
  bb 0.52), and is listed where the translation is cut and bb's English
  is not: as the screen `<route>-descriptions`, or as the route itself
  where the description was cut on a card the screen shows (the report
  keeps the first screen of a text). So a new release's long
  descriptions show in the report without a screen for each card: shorten
  them in the glossary's words, keeping the whole meaning.
- **Clipped placeholders**: the same for the translated placeholder of an
  empty input or textarea, measured with its font against the room Chrome
  gives it (an input's width, a textarea's lines), counted only where the
  English placeholder fits the field's twin in a copy of the page's part
  around it in bb's English (translated buttons beside a field take its
  room; the copy is an approximation of bb's English layout, and where it
  has no twin, the field itself counts), and listed apart in
  report.md and `clippedPlaceholders` of report.json. CI does not fail on
  them yet (#336), but fix them like clipped labels; where no shorter
  wording fits, say so in the pull request.
- **English strings left**: translate what is a whole interface string in the
  snapshot. A text the plugin translates in its place by a name hint counts
  as translated wherever it shows, by the plugin's own engine (#452): one
  listed here has no entry of its place, or its place was not found. A label with a number or a name ("2 files") gets a template
  (`patterns.json`), a sentence bb splits into several text nodes a row
  (`rows.json`), as in step 2. What neither can express (a piece of a
  sentence that no row holds) cannot be fixed in a dictionary: list it in
  the pull request under "Engine limits", do not invent workarounds.
  A third-party plugin's description is never translated (#391, README "A
  third-party plugin's description"): no entry in any language, also when
  the collected strings (`bb i18n missing`) list one. Only bb's own
  plugins have their descriptions in the snapshot (`where` "marketplace" in
  `dict/source/bb-app.jsonl`); any other plugin's comes from its
  marketplace. The check does not count them (it reads them from its bb:
  `bb plugin list --json` and `bb plugin search "" --json`, the log's line
  "third-party plugins' descriptions not counted"), and a dictionary entry
  for one is a problem of the run ("dictionary … translates a third-party
  plugin's description"): drop the entry from every file of every
  language, unless its English is one of bb's own strings.
  `src/third-party-descriptions.test.ts` holds those dropped so far.
- Compare the coverage with the previous release pull request. A drop of more
  than two points needs an explanation in the pull request.

The settings of Account Pooler and bb harness are screens too, with the
experiment and plugin turned on in the throwaway bb, their single-select
menus as screens of their own (`settings_plugins_account_pool-selection`,
`settings_plugins_bb_harness-tools`), every option picked once on its
trigger and the option selected before picked again, and bb harness's API
key form (`…-key`; see the README,
"Development"). When a release renames the experiment, moves a section or
relabels a menu, the run says so under "Not checked" (an experiment not
turned on, "nothing to expand", a menu or an option that did not open):
update `EXPERIMENTS` and `ROUTE_STEPS` in `tools/livecheck-screens.mjs`.
The same holds for the plugin pages (`plugins_workflows`,
`plugins_agent_annotations`, `plugins_bb_mcp_gateway`, #363): only the
plugin's details are scored, also in the phone layout where they open as a
shelf; a moved panel shows as "no label in …", a plugin that did not turn
on as `"Capabilities" is not shown`.
The GitHub plugin's issue list, pull request list and issue page
(`plugins_github_github`, `…_pulls`, `…_issues_livecheck_demo_12`, #255)
and the issue list's query suggestions (`plugins_github_github-suggestions`)
are screens too: the check installs the plugin in the throwaway bb and
serves it a fixture repository, `livecheck/demo`, from its own stand-in
for `gh` (`tools/livecheck-github.mjs`). No account, token or request
reaches GitHub: the stand-in answers only the reads of that repository
in the exact shape bb 0.52 sends them, refuses everything else (also
`gh auth token`) and records every call but its `gh --version`, which
the script answers itself, and no bb starts unless the
stand-in is the `gh` bb would run (also on its login shell's PATH, from
the home directory) and answers there as the plugin expects ("the
throwaway bb would run … as gh, not the check's stand-in", "… read of the
login PATH … gave none": the shell's profile or the plugin's lookup of
`gh` changed; see `verifyStandIns`). On a machine with a `gh` the plugin
falls back to (`/opt/homebrew/bin/gh`, `/usr/local/bin/gh`), the run
says "GitHub plugin not set up, its screens not checked: bb's GitHub
plugin would run …": that `gh` may read the machine's account, so the
check does not install the plugin there; check the plugin's screens on a
machine without one (CI's runners have none). When a release changes the plugin's
lists query (`REPOSITORY_LISTS_QUERY`) or how it sends it, its sync gets
no lists and the run says "GitHub plugin not set up, its screens not
checked" and leaves the four screens out. A change to another call (new
`--json` fields of `issue view`, another endpoint, another argument) is
refused when a screen makes it: the screen shows bb's error instead of
the fixture, and every call the stand-in refused is a problem of the run
("the stand-in for gh refused a call it does not know", or "the GitHub
plugin tried to change GitHub" for a write), but for the two bb makes on
every run in their exact shape, `gh auth token --hostname github.com`
and GitHub PR Status's `gh pr view [<branch>] --json url`. The log ends
with the calls the stand-in refused: compare the calls the plugin makes
in `github/dist/server.js` with `ghAnswer` and `expectedRefusal` and the
fixture and update them. At 1100 px only the issues' list is checked,
for the panel's header; the lists' rows are laid out there as on the
phone.
A moved query field or suggestion list shows as a problem of
`…-suggestions`: update `GITHUB_QUERY_FIELD` and `GITHUB_SUGGESTIONS` in
`tools/livecheck-screens.mjs`. The lists' column headers run over into
the next column rather than clip: one that runs into the next header or
wraps is listed under clipped labels in child elements as
`…-columns` (`columnHeaderClips`); give it a shorter word in the list's
header only (`markup: github-list-header`, as Russian «Кому» for
"Assignee"). A moved header row is a problem of `…-columns`: update
`GITHUB_LIST_HEADER`.
When bb ships an experiment for everyone, drop it from `EXPERIMENTS` and keep
its route and steps.

Repeat until nothing clipped is left and the English left is explained.

CI repeats this check without agent threads on the pull request (one job per
language, judged by the job `livecheck`, see step 5) and is the gate. The
local run stays: it is faster, and only it sees the agent-thread screens.
It is also the only run that sees Settings → Usage with data: the throwaway
bb reads the usage of the host's provider logins, CI has none. A coverage
difference on `settings_usage` between the local run and CI, or between
two local runs on hosts with other logins, comes from that (#178).

The dialogs are local-only too. After every screen of every language, the
run with agent threads opens bb's dialogs and menus in each language
(desktop, 1500px) and checks them like screens: a thread's context menu and
its delete and archive dialogs with the child-thread sentence, the same for
two selected threads, the Monaco editor's prompts (reload or open another
file over unsaved edits, a save over a file changed on disk, "Disk version
loaded."), and the cards of an agent that waits for an approval and for an
answer. Screenshots are `<language>/dialog-*.png`. It makes what they need
only then (placeholder threads with a child each, two files in the demo
repository, the Monaco editor switched on until the end, a Claude Code
thread that writes outside its workspace and waits for the approval), so
the screens and the marketplace screenshots stay as they were, closes
every dialog with Cancel, Escape or "Keep disk version", and at the end
answers the question and denies the approval. Only bb's labels count:
the agent's own words in its question (prompt and options) do not.
`report.md` lists them in their own table, "Dialogs (local run only)":
their coverage,
English strings left and clipped labels are not part of the coverage
above, and neither CI nor its baseline ever sees them (`--no-threads` opens
none). A clipped label there is fixed like any other; English left there
is listed in the pull request like on the screens. A dialog that could not
be opened or is not on top (a delete or archive dialog must also name its
child threads), and what the run could not undo at the end (an agent still
waiting, the editor still on), is listed under "Dialog problems"
(`dialogs.problems` in `report.json`) and fails the run with exit code 1,
like a screen.

The popover pass (#132) opens, on every screen of every language at
desktop width and on the phone, the menus, selects, popovers and pickers
there, at desktop width also the context menus, their submenus, the
tooltips and the title tooltips, scores each inside itself and closes it
(README, "Development"). `report.md` lists it in its own section,
"Popovers": its coverage, the English strings left and the clipped
labels are not part of the coverage above; CI's gate fails on its clipped
labels like on a screen's (`--fail-on-popovers`), and the pull request
comment compares the pass with main. Fix a
clipped label there like any other, and translate what is a whole string
of bb's, as on the screens (the names of models, themes and providers
stay English); the report lists a text left as bb's string or as its
template, and one that is neither (a name, someone's words) only as
"none of bb's strings". Look at "left closed" and "nothing to score": a
new bb whose trigger's label comes onto the skip list, or that becomes a
toggle, shows there. A trigger that loses its `aria-haspopup` is not
found at all: compare the number of popovers scored with the last release
pull request. "Popover problems" (a popup that did not close, a trigger
that left the page, a screen left covered) fail nothing, but say where
the pass could not go on: the route was opened again and the rest of that
screen's pass skipped. CI runs the same full pass; `--popovers sample`
runs a smaller one, `--popovers off` none.

The pass opens and never acts, with one exception (#453): to score a
toast, it clicks "Copy link" in a thread's context menu once per language
at desktop width (on the home screen after its pass) and once on the
phone, on the run's first agent thread, or without agent threads on a
placeholder thread of the throwaway bb, with the browser's clipboard
replaced by a recorder from that click until the page goes. It clicks
only the menu's one item whose English, as the page recorded it, is
"Copy link". The toast is scored as `thread-menu~toast-copy_link` (and
`…@390`); only a toast with the step's title counts. A new bb that
renames the action or its toasts, or copies another way, and a dictionary
that gives two items of the menu the action's words, show under "Popover
problems" ("… not clicked, …", "no toast "Thread link copied" or …", "…
not one link", "… not the thread's"): update `TOAST_STEP` in
`tools/livecheck-popovers.mjs`, or the dictionary.

The plugin's own collection of untranslated strings runs on the throwaway
bb during the whole check (#133), and `report.md` lists what it collected
per language ("Untranslated strings the plugin collected"). In a release
pull request, the comment of CI's live check lists the strings that main's
baseline does not have: the new release's gaps by name. Translate them as
in step 2, or say why they stay English.

`--shots screenshots` refreshes the screenshots of every language in
`screenshots/`: the six of the marketplace gallery
(`bbMarketplace.screenshots` in `package.json`) and the others of the
README's "Screenshots" section. Look at them before committing: no e-mail
addresses, home paths, host names, real project or thread names or other
private data. Do not commit a screenshot that neither `package.json` nor the
README references (`thread-de.png`, written when the demo threads exist, is
one). A new language adds its own screenshot (an entry in `marketplaceShots`
in `tools/livecheck.mjs` and in the README) in the pull request that adds it.

## 4. Release notes and version

- `package.json`: raise the minor version (`0.3.0` → `0.4.0`). Fixes without a
  new bb release raise the patch version.
- `CHANGELOG.md`: a new section on top, `## <plugin version> (bb X.Y.Z)`,
  with the number of new strings per language. The release workflow uses
  this section as the release notes.
- `README.md`: update the string counts in the language table if they changed
  by more than 100.

Merging to `main` tags the version and publishes a GitHub release once the
checks of that commit pass (job `release` in `.github/workflows/ci.yml`); the
bb marketplace picks the tag up.

## 5. Pull request

1. Commit with a message like `bb X.Y.Z: translations for ru, de, zh-CN, ja, uk, es, pt-BR, ko and zh-TW`. No AI
   attribution anywhere: no `Co-Authored-By`, no "Generated with" lines.
2. `git push -u origin release/bb-X.Y.Z` and open the pull request against
   `main`. Body:
   - summary: bb `$PREV` → `X.Y.Z`, new strings per language;
   - the templates bb added and removed (step 1), each new one with its
     template or the group that excludes it;
   - the `report.md` of the last live check;
   - "Engine limits": English left that a dictionary cannot fix;
   - "Open questions": terms or wordings you were unsure about.
3. Review: start a Codex child thread that reviews the pull request
   (`bb thread create --project "$BB_PROJECT_ID" --parent-self --provider codex
   --model gpt-6.2-astra --reasoning-level xhigh --new-environment worktree
   --base-branch release/bb-X.Y.Z --prompt "Review pull request #N of
   arzner/bb-plugin-i18n …; do not change files or comment on GitHub"`),
   wait for it, fix what is right, answer what is not, push again.
4. CI (`.github/workflows/ci.yml`) must be green, including the live check
   jobs: `livecheck (<language>)` runs the live check of one language without
   agent threads on bb from `dict/source/meta.json`, and `livecheck` fails on
   a screen not checked, a clipped label, or a coverage drop of more than two
   points against the baseline of `main` (branch `livecheck-baseline`; a
   comment that warns "Coverage not compared" had none). Its verdict is the pull
   request comment that starts with "Live check"; the merged report is the
   `livecheck` artifact of the workflow run, the screenshots of each language
   the `livecheck-<language>` artifact. Fix what it finds and push again. A
   drop that is right (bb added untranslatable screens) is explained in the
   pull request; only the maintainer adds the label `coverage-drop-ok`.

## 6. Tell the maintainer

```sh
bb push-notifications send --title "bb-plugin-i18n: bb X.Y.Z ready to merge" \
  --body "<pull request URL>" --thread "$BB_THREAD_ID"
```

Then stop. Do not merge.

## Automation

Two bb script automations in this project, installed once from a checkout of
`main`:

```sh
bb automation create --project <project id> --name "bb release watch (i18n)" \
  --cron "0 7 * * *" --timezone Europe/Berlin \
  --script-file tools/release-watch.mjs --interpreter node --timeout 2m \
  --working-directory automation-storage
bb automation create --project <project id> --name "bb release watch (i18n): update script" \
  --disabled --cron "0 7 * * *" --timezone Europe/Berlin \
  --script-file tools/release-watch-update.mjs --interpreter node --timeout 2m \
  --working-directory automation-storage
```

### The watch

`bb release watch (i18n)` runs daily. It prints nothing on days without a new
bb release. When bb on npm is newer
than `dict/source/meta.json` on `main`, it starts a thread with full access in
a fresh worktree that follows this runbook. The thread goes into the sidebar
section `bb-plugin-i18n`, looked up by name because section ids are local to
each bb; without a section of that name it starts outside sections. Another
name comes from the automation's environment variable `I18N_SECTION` (empty:
no section). Only one update runs at a time:
while a `release/bb-…` pull request is open, or a started thread has not
opened one yet, it waits; the next bb version is picked up on the first run
after the merge. A thread without a pull request after two days gets a push
notification instead of a second thread. Network or GitHub failures fail the
run, and bb retries it. It remembers started threads in
`i18n-release-watch.json` in its working directory, hence
`--working-directory automation-storage`.

### Keeping the watch's copy current

An automation runs its own stored copy of the script, not the file in the
repository. On every run the watch first compares that copy with
`tools/release-watch.mjs` on `main`. When they differ, it sends the push
notification "release watch script is out of date" with a link to the changes,
every day until the copy is refreshed. The file from `main` is only compared,
never executed. A failed comparison (network, GitHub) is printed in the run
output and does not affect the release check.

On that notification, open `bb release watch (i18n): update script` under
Automations and choose **Run now** in its `⋯` menu (or run
`bb automation run <updater id> --project <project id>`). The updater is
disabled, so its schedule never fires; it only runs when started by hand. It:

- finds the watch automation of the project by its name (another name: the
  updater's environment variable `I18N_WATCH_NAME`);
- downloads `tools/release-watch.mjs` and `tools/release-watch-update.mjs` from
  the current commit of `main` and installs them with `bb automation update`
  into the watch and into itself, so neither copy goes stale; schedule,
  environment and the enabled state stay as they are;
- prints one line naming the installed commit, for example
  `installed main at 1a2b3c4 (2026-12-04, "…") into bb release watch (i18n) (auto_…) and this automation (auto_…)`.

The updater installs what is on `main`; it does not run it. The next run of
the watch uses the new copy. Both scripts take `DRY_RUN=1` to report what they
would do without changing anything.

## Marketplace listing (one-time, by the owner)

The bb marketplace crawler lists a GitHub plugin only when the repository has
the topic `bb-plugin`. The owner sets it once:

```sh
gh repo edit arzner/bb-plugin-i18n --add-topic bb-plugin
```

After the next `vX.Y.Z` tag, check the verdict for `github:arzner/bb-plugin-i18n`
in https://getbb.app/marketplace/v1/index/v1/report.json (`"status": "listed"`,
no warnings). Agents do not change repository settings.
