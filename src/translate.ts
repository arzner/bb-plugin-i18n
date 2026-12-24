/**
 * Pure translation logic: looking a string up in the dictionary and the rules
 * about which DOM nodes must not be touched. Nothing here calls DOM APIs beyond
 * types, so the module is fully covered by unit tests.
 */

/**
 * Marks what the plugin itself adds to bb's page (the settings search list
 * and its status). Such an element also carries `data-bb-i18n-skip`, so it is
 * never translated; and its text is never read as bb's, by context entries or
 * by plugin names looking for a description: it is not part of bb's layout.
 */
export const PLUGIN_UI_ATTRIBUTE = "data-bb-i18n-ui";

/**
 * A plugin's overview on its page (`/plugins/<id>`, "Plugin details", bb
 * 0.52 ToolsView `no` under bb's heading "Overview"): the `overview`
 * Markdown of the plugin's listing (a built-in plugin's in bb's
 * `builtin-plugins/marketplace.json`, any other plugin's in its
 * marketplace's listing), rendered by react-markdown into headings,
 * paragraphs, lists, bold runs, links and inline code. It is the author's
 * prose, English as the listing writes it, and bb's strings do not carry
 * it: a paragraph is split into a text node per run ("A ", "Workflow run",
 * " panel that lists…"), so an exact key that matches one run would swap a
 * word of bb's into an English sentence (#368). So the whole overview is
 * protected, text and hints, like a message body. The plugin's
 * description above it (`p[data-plugin-summary]`, a built-in plugin's in
 * every dictionary) and bb's heading "Overview" stay translated.
 */
export const PLUGIN_OVERVIEW_SELECTOR = "[data-plugin-overview]";

/**
 * A skill's description on its card in the skills registry (Skills →
 * Browse, `/extensions/skills`, bb 0.52's skills plugin: `dc` renders the
 * resource card `rn`, the description its span in the card's second row,
 * `span.col-span-2.row-start-2`, after the empty button over the card): the
 * `summary` skills.sh lists for the skill, the `description` its author
 * wrote into its SKILL.md, fetched at run time (#391). bb's strings do not
 * carry it, it changes as the author edits the skill, and it may read like
 * a key or a template of bb's ("Settings", "Open {name} in editor"). So it
 * is protected as a whole, text and hints, like a plugin's overview. bb's
 * own words on the card stay translated: the byline's "by", the counts'
 * hints, the fork button's hint. A registry skill's page shows no summary:
 * its SKILL.md is rendered Markdown (`[data-markdown-preview]`).
 */
export const SKILL_REGISTRY_DESCRIPTION_SELECTOR =
  '[data-bb-plugin="bb--skills"] div.group > button:first-child:empty ~ span.col-span-2.row-start-2';

/**
 * Subtrees inside which nothing is ever translated.
 *
 * This is conversation content, not interface labels: swapping text there would
 * distort what a person wrote or what the model answered. An agent answering
 * "Done" is not a "Done" button.
 *
 * Message bodies are marked differently across bb versions, so both anchors are
 * kept: `data-markdown-preview` renders both the user bubble and the agent's
 * markdown in 0.39, and `data-message-column` appeared in the newer timeline.
 * An extra selector is harmless; a missing one is a hole in the protection.
 *
 * A plugin's overview on its page (`PLUGIN_OVERVIEW_SELECTOR`) is protected
 * the same way: it is the listing's own prose, not a label of bb's. So is a
 * skill's description on its card in the skills registry
 * (`SKILL_REGISTRY_DESCRIPTION_SELECTOR`, #391): its author's.
 *
 * A queued message's row is protected for the message it holds; bb's status
 * of the message in it is translated all the same (`queuedArea` of
 * queued-status.ts, with `PROTECTED_BESIDES_QUEUED_ROW`, #352).
 */
const PROTECTED_AREAS: readonly string[] = [
  "[data-markdown-preview]",
  "[data-message-column]",
  PLUGIN_OVERVIEW_SELECTOR,
  SKILL_REGISTRY_DESCRIPTION_SELECTOR,
  "[data-timeline-file-diff]",
  "[data-queued-message-row]",
  "[data-prompt-mention]",
  "[data-bb-i18n-skip]",
  // Kept for pages marked by the plugin this one grew out of.
  "[data-bb-ru-skip]",
  "pre",
  "code",
  "kbd",
  "samp",
  // Text nodes of <style> and <script> are CSS and JS, not labels. The
  // collection once brought a radix rule from there: a sure way to break layout.
  "style",
  "script",
  "noscript",
  "template",
  "svg",
  "textarea",
  "input",
  "select",
  "option",
  '[contenteditable]:not([contenteditable="false"])',
  ".cm-editor",
  ".monaco-editor",
];
export const PROTECTED_SELECTOR = PROTECTED_AREAS.join(",");

/**
 * The name in the header of a machine's group in the sidebar organized by
 * machine, with its `title`. bb's own group "No machine" has its own key; a
 * group of a machine bb no longer knows is named "Unknown machine" by bb
 * with the same markup, and the translator tells that one apart
 * (`MACHINE_NAME_FALLBACKS`).
 */
export const MACHINE_GROUP_NAME_SELECTOR =
  '[data-sidebar-visibility-group^="machine:"]:not([data-sidebar-visibility-group="machine:no-machine"]) > [data-sidebar-rename-row] > [data-sidebar="group-label"] span[title]';

/**
 * A group's name in the thread list's customize list ("Customize list",
 * bb 0.52 SidebarVisibilityCustomize; each row keyed by its group, as the
 * sidebar keys it, `data-sidebar-visibility-group`): the title in the
 * row's button. A machine's, a custom section's and a project's are
 * names, which the row's drag handle ("Reorder <name>", name-hints.ts,
 * place `sortable`) holds as written; Personal, "No machine" and bb's
 * other rows there ("Pinned", "Threads": keys of their own) are bb's. A
 * machine's row may hold bb's "Unknown machine" as the group's header
 * does (`MACHINE_NAME_FALLBACKS`).
 */
const CUSTOMIZE_ROW_NAME = "> button[data-sidebar-customize-launch] > span.truncate";
export const MACHINE_CUSTOMIZE_NAME_SELECTOR = `[data-sidebar-customize-item^="machine:"]:not([data-sidebar-customize-item="machine:no-machine"]) ${CUSTOMIZE_ROW_NAME}`;
const GROUP_CUSTOMIZE_NAME_SELECTOR = [
  `[data-sidebar-customize-item^="section:"] ${CUSTOMIZE_ROW_NAME}`,
  `[data-sidebar-customize-item^="project:"]:not([data-sidebar-customize-item="project:proj_personal"]) ${CUSTOMIZE_ROW_NAME}`,
].join(",");

/**
 * A project's name in bb's OptionDisplay of the project (bb 0.52, #262):
 * under a thread's composer (`div[title="Project: <name>"]`) and in the
 * footer of an automation's prompt. bb's display holds its leading icon, its label for
 * screen readers ("Project: "), the value and the compact value, both the
 * project's name. Only the project's display is led by bb's Folder icon,
 * and it comes first: under a thread's composer before the environment
 * (whose display has no icon there) and the branch; in the automations
 * plugin's footer before the display of the environment, which may lead
 * with a Folder too ("Default", "Personal folder") but always comes last,
 * alone when the project is Personal (which bb does not show there, nor
 * under a thread's composer). The label for screen readers and the
 * display's `title` ("Project: {name}", the name as written) are bb's,
 * and so are the other displays and the composer's menus ("Edits",
 * "Plan"). Part of `USER_CONTENT_SELECTOR`.
 */
export const PROJECT_DISPLAY_NAME_SELECTOR = [
  ":not([data-automation-prompt-footer]) > div > [data-option-display]:first-child",
  "[data-automation-prompt-footer] > div > [data-option-display]:first-child:not(:last-child)",
]
  .flatMap((display) =>
    ["data-promptbox-full-label", "data-promptbox-compact-label"].map(
      (label) => `${display} > span > [data-icon="Folder"]:first-child ~ span[${label}]`,
    ),
  )
  .join(",");

/** bb's Folder icon leading the composer's project button (root-compose `ic`) once its projects are loaded. */
const PROJECT_CONTROL_FOLDER =
  '[data-promptbox-project-control]:not([aria-busy="true"]) > span > [data-icon="Folder"]:first-child';

/**
 * The full label of the composer's project button (bb 0.52 root-compose
 * `ic`, `aria-label` "Project: <full label>") after bb's Folder icon: a
 * project of its list (#279, #282). bb leads with Folder for a project of
 * the list, for "All projects" and while it loads ("Loading projects…",
 * `aria-busy`, not selected here); its own other choices lead with other
 * icons ("No project" with FolderMinus, "Agent chooses" with FolderSearch,
 * "Work in a project" with FolderPlus). On the new thread screen
 * (`[data-new-thread-footer]`) the list holds the person's projects
 * without Personal, so this is always a person's project's name there; in
 * Settings → Archived threads the list holds Personal too, and the filter
 * shows "All projects", so the translator tells bb's choice from a
 * person's project there by the open menu (`projectFilterByBb`). The name
 * the hint holds (`hintName`).
 */
export const PROJECT_CONTROL_NAME_SELECTOR = `${PROJECT_CONTROL_FOLDER} ~ span[data-promptbox-full-label]`;

/**
 * The project button's full and compact labels after bb's Folder icon
 * (`PROJECT_CONTROL_NAME_SELECTOR`), both the project's name (#282). Part
 * of `USER_CONTENT_SELECTOR`; bb's own choices among them (Personal, "All
 * projects" in Settings → Archived threads) are told apart by the
 * translator (`namedByBb`).
 */
export const PROJECT_CONTROL_LABEL_SELECTOR = ["data-promptbox-full-label", "data-promptbox-compact-label"]
  .map((label) => `${PROJECT_CONTROL_FOLDER} ~ span[${label}]`)
  .join(",");

/**
 * A machine's row of the concurrency limit's settings (Settings → Plugins
 * → Concurrency limit, bb 0.52): the rows of its second section, "Host
 * limits", whose heading the first section ("Overall limit") lacks. A row
 * shows the machine's name first, then bb's "4 processors" and "Offline";
 * its field's `aria-label` is "<name> thread limit".
 */
export const CONCURRENCY_HOST_ROW_SELECTOR =
  '[data-bb-plugin="concurrency-limit"] div:has(> h3) + div > [role="list"] > [role="listitem"]';

/**
 * A person's project's name in the header of its group in Settings →
 * Archived threads (bb 0.52 SettingsView `xl`, #288): a `section` per
 * project, its header bb's Folder icon, an `h3` with the name and bb's count
 * ("1 thread"), then the group's threads, each a link to the thread. bb
 * links a thread of Personal as `/threads/<id>` and a thread of any other
 * project as `/projects/<id>/threads/<id>`, so a group whose links lead into
 * a project is a person's project's; Personal's group stays bb's label.
 * When bb does not know the project (its projects not loaded yet, or gone)
 * the header reads bb's "Unknown project" (`PROJECT_NAME_FALLBACKS`).
 */
export const ARCHIVED_GROUP_NAME_SELECTOR =
  'section:has(> div > div > a[href*="/projects/"][href*="/threads/"]) > div:first-child > [data-icon="Folder"]:first-child + h3';

/**
 * What bb itself writes in the header of an archived group
 * (`ARCHIVED_GROUP_NAME_SELECTOR`) for a project it does not know: a label
 * of bb's, translated as one. A project a person named exactly so reads as
 * bb's label there, and only there.
 */
export const PROJECT_NAME_FALLBACKS: readonly string[] = ["Unknown project"];

/** A suggestion's content in the composer's mention menu (`MENTION_NAME_SELECTOR`). */
const MENTION_ROW_CONTENT = "[data-promptbox-typeahead-menu] button[title] > div";

/**
 * bb's icons that lead a suggestion of the composer's mention menu whose
 * label is a name a person gave (`MENTION_NAME_SELECTOR`): Folder (a
 * project, a folder of the workspace or of the thread's storage),
 * SectionAdd (a section), File (a file) and Paperclip (an attachment).
 */
export const MENTION_NAME_ICONS: readonly string[] = ["Folder", "SectionAdd", "File", "Paperclip"];

/**
 * The label of a suggestion of the composer's mention menu that is a name
 * a person gave (`MENTION_NAME_SELECTOR`): the span right after one of
 * `MENTION_NAME_ICONS`.
 */
export const MENTION_NAME_LABEL_SELECTOR = MENTION_NAME_ICONS.map(
  (icon) => `${MENTION_ROW_CONTENT} > [data-icon="${icon}"]:first-child + span.truncate`,
).join(", ");

/**
 * The names a person gave in the composer's mention menu (bb 0.52 composer
 * plugin, `@` in the prompt, inside bb's `[data-promptbox-typeahead-menu]`,
 * #291, #295): each suggestion a button whose `title` is bb's hint, its
 * icon (bb's `qp`: the suggestion's kind), the primary label, an optional
 * trailing part and a thread's relation badge. Told by the icon and the
 * slot, never by the text:
 *
 * - the label after Folder (a project, a folder of the workspace or of the
 *   thread's storage), SectionAdd (a section), File (a file) or Paperclip
 *   (an attachment, its file's name): `MENTION_NAME_LABEL_SELECTOR`;
 * - the parent path a file's or a folder's row trails with (bb's `Hv`, the
 *   only `span[dir="rtl"]` there, between left-to-right marks);
 * - the project a thread's row trails with (bb gives it only for a
 *   person's project, never for Personal): the span after the thread's
 *   title (`.bb-thread-title`, kept as any thread's title) behind UserRound.
 *
 * The list of projects there is the person's projects and Personal, which
 * bb renders the same way under the same name ("Personal", hint "Project:
 * Personal") and orders by name and id, so nothing in the markup tells
 * bb's Personal from a person's project named "Personal": the label is
 * kept as written there too. A plugin's mention provider's item (#303) is
 * the provider's content, its label and its subtitle kept as written
 * (`MENTION_MENU_SELECTOR`), whatever its icon. bb's own words there
 * ("No matching mentions", the relation badge) are no such slot; its group
 * headings are read by the translator (`MENTION_GROUP_HEADING_SELECTOR`).
 */
export const MENTION_NAME_SELECTOR = [
  MENTION_NAME_LABEL_SELECTOR,
  `${MENTION_ROW_CONTENT} > span[dir="rtl"]`,
  `${MENTION_ROW_CONTENT} > [data-icon="UserRound"]:first-child + .bb-thread-title + span.truncate`,
].join(", ");

/**
 * The label of any row of the composer's typeahead menus (bb 0.52 composer
 * `of`, #303, #313): the span right after the row's icon. In the mention
 * menu (`@`, `pO`) every label is a name (a project's, a section's, a
 * file's, an attachment's, a plugin's item's; a thread's title is
 * `.bb-thread-title` and kept as any title); in the commands menu (`/` and
 * `$`, `gO`) the command's name, an identifier a person types (bb's
 * "handoff", a provider's "compact", a skill's, a project's, a person's
 * or a plugin's), which no entry may reach. Kept whatever the icon.
 */
export const MENTION_LABEL_SELECTOR = `${MENTION_ROW_CONTENT} > :first-child + span.truncate:not(.bb-thread-title)`;

/**
 * The label of a row of the composer's mention menu shaped as a plugin's
 * mention provider's item (bb 0.52 composer `pO` and `of`, `kind:
 * "plugin"`, #303): the label (`MENTION_LABEL_SELECTOR`) after the row's
 * icon, which bb renders for any item's icon (`PluginMentionItem.icon`:
 * Zap by default, one of bb's icons, the plugin's own, or an image's mask,
 * `data-plugin-icon-asset`), the row's last span or before a trailing
 * span, the last. A command's name with a description or an argument
 * hint has them after it in a `span.flex` of their own
 * (`MENTION_COMMAND_DETAIL_SELECTOR`). A command's name alone and a
 * file's label before its parent path (`span.truncate[dir="rtl"]`) have
 * this shape too: the translator tells a plugin's item by its hint
 * (`mentionPluginRow`).
 */
export const MENTION_PLUGIN_LABEL_SELECTOR = `${MENTION_ROW_CONTENT}:has(> span.truncate:last-child) > :first-child + span.truncate:not(.bb-thread-title)`;

/**
 * The subtitle a plugin's mention item may trail with
 * (`PluginMentionItem.subtitle`, rendered like a thread's project, bb's
 * `uO`, the row's last span, #303): an issue's repository, a document's
 * vault and preview, a resource's place, the provider's content, kept as
 * written whatever the item's icon. bb's own Tasks provider writes it as
 * "<tracker project> · <status>" (the tasks plugin's `searchTasks`), the
 * status one of its words: the translator reads that last piece there
 * (`namedByBb`, `mentionTaskSubtitle`, #312).
 */
export const MENTION_PLUGIN_SUBTITLE_SELECTOR = `${MENTION_ROW_CONTENT} > :first-child + span.truncate:not(.bb-thread-title) + span.truncate:not([dir]):last-child`;

/**
 * A command's description and argument hint in the composer's commands
 * menu (bb 0.52 composer `gO`, #313), each a span in the `span.flex` after
 * the command's name. A skill's, a project's or a person's command's are
 * their author's words, kept as written; bb's own built-in commands'
 * ("Hand off to a new thread", "Compact context"), in the group bb heads
 * "Commands" (origin `builtin`), are read the usual way (`namedByBb`).
 */
export const MENTION_COMMAND_DETAIL_SELECTOR = `${MENTION_ROW_CONTENT} > :first-child + span.truncate + span.flex > span`;

/**
 * The heading of a group of the composer's typeahead menus (composer `qv`,
 * the group's first child; then its rows, in a list of their own or, past
 * 24 commands, in a virtualized one), #312: bb's words ("Threads",
 * "Projects", "Commands", "Skills", …) or a plugin's mention provider's
 * label, the plugin's content, kept as written. bb's built-in plugins'
 * providers ("Tasks", "Docs", "GitHub issues", "GitHub pull requests"),
 * told by their label and the icon of their items, are bb's words
 * (`namedByBb`).
 */
export const MENTION_GROUP_HEADING_SELECTOR =
  "[data-promptbox-typeahead-menu] .pb-1 > div > div:first-child > span:first-child > span:first-child";

/**
 * The slots of the composer's typeahead menus that hold a name or someone
 * else's words (#303, #312, #313): every row's label, a plugin's item's
 * subtitle, a command's description and argument hint, a group's heading.
 * The translator reads bb's own among them (`namedByBb`).
 */
export const MENTION_MENU_SELECTOR = [
  MENTION_LABEL_SELECTOR,
  MENTION_PLUGIN_SUBTITLE_SELECTOR,
  MENTION_COMMAND_DETAIL_SELECTOR,
  MENTION_GROUP_HEADING_SELECTOR,
].join(", ");

/**
 * The relation badge of a thread's row in the composer's mention menu
 * (composer `lO`, words from `Kv` and `sO`, #302): bb's Badge pushed to the
 * row's end, its word in `span.min-w-0`, or, where the short word for a
 * narrow menu differs ("same environment", "same env"), the full and the
 * short word in a span each.
 */
export const MENTION_RELATION_SELECTOR = [
  "[data-promptbox-typeahead-menu] button[title] > div > span.ml-auto > span > span.min-w-0",
  "[data-promptbox-typeahead-menu] button[title] > div > span.ml-auto > span > span.min-w-0 > span",
].join(", ");

/**
 * The trailing slot of the new tab's "Start terminal" action (the right
 * panel's plugin `nav-panel`, bb 0.52 TerminalHostSelector): the machine
 * the terminal starts on, as a plain value ("Machine: <name>", or bb's
 * "Loading…" and "No machines") or, with several machines, as the button
 * of a menu.
 */
export const TERMINAL_HOST_SELECTOR = "#file-search-result-start-terminal ~ div:last-child";

/**
 * What bb itself writes where `TERMINAL_HOST_SELECTOR` shows a machine's
 * name: labels of bb's, translated as ones. A machine named exactly so
 * reads as bb's label there, and only there.
 */
export const TERMINAL_HOST_FALLBACKS: readonly string[] = ["Loading…", "No machines"];

/**
 * bb's label of a machine picker (bb 0.52): TerminalHostSelector, the
 * machine a terminal starts on (a new tab's "Start terminal", the header of
 * a file preview), labels its value, its menu's button and the menu itself
 * "Machine", and so does the dialog that adds a project's folder. No other
 * picker or menu of bb's has that label, so what such a picker or menu
 * names is a machine. The translator reads the label in English, as bb
 * wrote it, under a translation of ours.
 */
export const MACHINE_PICKER_LABEL = "Machine";

/**
 * Where a picker shows the name of what it picks, by bb 0.52's markup
 * alone; where the picker's label is `MACHINE_PICKER_LABEL`, the name is a
 * machine's (the translator checks the label):
 *
 * - bb's OptionDisplay (TerminalHostSelector with one machine): the value
 *   after its label for screen readers ("Machine: "), the label's span
 *   right before it;
 * - the button of bb's select menu (TerminalHostSelector with several
 *   machines): the name in the span that carries the button's `title`
 *   ("Machine: <name>"), its `aria-label` the picker's label;
 * - an item of that menu (a portal: a Radix menu labelled by its button,
 *   on a phone a drawer labelled by its heading): the item's label, its
 *   `title` the name too, before bb's "Offline" when the machine is not
 *   connected.
 */
export const PICKER_VALUE_SELECTOR = "[data-option-display] > span > [data-promptbox-full-label]";
export const PICKER_BUTTON_NAME_SELECTOR = 'button[aria-haspopup="menu"] > span[title]:first-child > span:last-child';
export const PICKER_ITEM_NAME_SELECTOR = '[role="menuitem"] > span:first-child > span:last-child > span:first-child';
export const PICKER_NAME_SELECTOR = [PICKER_VALUE_SELECTOR, PICKER_BUTTON_NAME_SELECTOR, PICKER_ITEM_NAME_SELECTOR].join(",");

/**
 * The checkbox of a machine in the dialog that installs bb's CLI skills on
 * machines (Settings → bb CLI skills, bb 0.52 SettingsView `jl`, with
 * several machines): a `label` holds the checkbox, its `aria-label` the
 * machine's name, then the machine's status dot (an empty `aria-hidden`
 * span), the name, and bb's "Installed", "Out of date", "Not installed" or
 * "Disconnected". No other checkbox of bb's has a status dot beside it.
 */
export const MACHINE_CHECKBOX_SELECTOR = '[role="dialog"] label > button[role="checkbox"]';

/** A machine's status dot: an empty `aria-hidden` span, not a plugin's icon. */
const STATUS_DOT = 'span[aria-hidden="true"]:empty:not([data-icon-root])';

/** The machine's name beside it, from the `label` that holds both. */
export const MACHINE_CHECKBOX_NAME = `:scope > button[role="checkbox"] ~ ${STATUS_DOT} + span`;

/**
 * A machine's name in the Account Pooler's "Machine tokens" list (#309):
 * the title of a row (`Xr`) in the list nested in the setting's row, the
 * plugin's only nested list; its meta ("issued 3h ago", "never used")
 * beside it are bb's words. The name is the machine's, else its id. The
 * row's Rotate button holds it in its hint, "Rotate the token for <name>"
 * (#320), a name hint of the place `machine-token`.
 */
export const MACHINE_TOKEN_NAME_SELECTOR =
  '[data-bb-plugin="account-pool"] [role="list"] > [role="listitem"] > [role="list"] > [role="listitem"] > div:first-child > div:first-child > span:first-child';

/**
 * Elements that hold a machine's name: the name a person gave the machine,
 * or the host name it reported when it was paired. bb renders it in many
 * places, mostly through one component (its icon, then the name), and the
 * name may read like a label ("Server", "Desktop"). Part of
 * `USER_CONTENT_SELECTOR`. A name that is only text among other text, inside
 * a sentence of a dialog ("Remove <name>?"), has no element of its own:
 * `NAME_SENTENCES` (name-sentences.ts) covers those.
 */
export const MACHINE_NAME_SELECTOR = [
  // bb's MachineLabel: a span holding the machine's icon and a span with
  // the name. Settings → Machines, the composer's machine picker (button
  // and options), the machine under a thread's composer. The thread's
  // machine status ("Machine is paused") puts the icon in a div or a
  // button, and the Info panel's label "Machine" sits in a `dt`.
  ':not(dt) > span > svg[data-icon^="machine:"]:first-child + span:last-child',
  // A machine in the composer's list of where a thread runs. A provider's
  // row there ("Worktree", its description) has the same content markup
  // under another value.
  '[role="option"][data-value^="machine:"] > [data-machine-target-content] > [data-machine-target-icon] + span',
  // A machine's group in that list, with its environments: the heading
  // holds its status dot (an empty span), the name, and bb's "this
  // machine" and "last seen …" after it.
  '[cmdk-group-heading] > span > span[aria-hidden="true"]:empty:first-child + span',
  MACHINE_GROUP_NAME_SELECTOR,
  MACHINE_CUSTOMIZE_NAME_SELECTOR,
  // The last crumb of a machine's settings page: Settings › Machines › name.
  'li:has(> a[href$="/settings/machines"]) + li > [aria-current="page"]',
  // A project's folders by machine (Settings → a project): a settings row
  // led by the machine's icon, its title a link to the machine's settings.
  'div:has(> svg[data-icon^="machine:"]) + div > span > a[href*="/settings/machines/"]',
  // The machine of a thread in the Info panel: its label holds the
  // machine's icon; the value is the name, "(offline)" after it.
  'dt:has(svg[data-icon^="machine:"]) + dd > span[title] > span:first-child',
  // A machine's row on the updates page: its icon, then its name (a
  // button when the row opens) and bb's tags ("this machine").
  "[data-updates-machine] > div:first-child > span:first-child > span:last-child > :first-child",
  // MachineLabel of a machine a machine provider made (a cloud machine):
  // the provider's logo (an `aria-hidden` span) in place of the icon. The
  // same span leads an agent's or an environment's label, so each place
  // is listed: a machine's row in Settings → Machines, the composer's
  // machine button (the label alone in it, where the environment button
  // holds three pieces), a machine in the composer's list of machines
  // (its value the host's id), the machine under a thread's composer next
  // to the project, and the Info panel (its label "Machine" with the logo,
  // its value's `title` "<name> (connected)"). A plugin's own icon is an
  // `aria-hidden` span too, with `data-icon-root` (bb's own icons are
  // `svg`), so a plugin's row or item led by one is not taken for these.
  '[data-machine-row] > a > div > div:first-child > span:first-child > span[aria-hidden="true"]:first-child + span:last-child',
  'button[data-promptbox-shrinkable-control] > span > span:only-child > span[aria-hidden="true"]:not([data-icon-root]):first-child + span:last-child',
  '[role="option"][data-value^="host_"] > span:first-child > span[aria-hidden="true"]:empty:first-child + span > span[aria-hidden="true"]:first-child + span:last-child',
  '[data-option-display] + span > span[aria-hidden="true"]:not([data-icon-root]):first-child + span:last-child',
  ...["connected", "offline", "unavailable"].map(
    (state) => `dt:has(> span > span[aria-hidden="true"]:first-child) + dd > span[title$=" (${state})"] > span:first-child`,
  ),
  // A machine's row of the concurrency limit: the name before bb's
  // "4 processors".
  `${CONCURRENCY_HOST_ROW_SELECTOR} > div:first-child > div:first-child > span:first-child`,
  // The machine a terminal starts on (the new tab): the plain value, or
  // the menu's button. bb's "Loading…" and "No machines" there are bb's
  // (`TERMINAL_HOST_FALLBACKS`).
  `${TERMINAL_HOST_SELECTOR} > [data-option-display] [data-promptbox-full-label]`,
  `${TERMINAL_HOST_SELECTOR} > button > span:first-child > span:last-child`,
  // The machine of a project's folder (the dialog that adds a folder to a
  // project): the menu's button, first in the dialog's form, and its
  // items lead with the machine's status dot, an empty span; bb's "Select
  // a machine" comes without one. The favicon colors' menu leads its items
  // with a swatch too, but its label is text beside it, not a span; a
  // plugin's item led by its own icon (`data-icon-root`, empty when the
  // icon is an image) is not one.
  '[role="dialog"] form > button[aria-haspopup="menu"] > span:first-child > span[aria-hidden="true"]:empty:not([data-icon-root]):first-child + span:last-child',
  '[role="menuitem"] > span[aria-hidden="true"]:empty:not([data-icon-root]):first-child + span',
  // A machine's row under a project of the worktree plugin's warm
  // worktrees (Settings → Plugins → Worktree), when the project has
  // checkouts on several machines: the rows of the list nested in a
  // project's row (the projects' list has an `aria-label`, a nested one
  // none) that have a control. The folder rows there have none. (The
  // control's marker is matched with its empty value: jsdom's selector
  // engine reads no bare attribute inside `:has()`.)
  '[data-bb-plugin="environment-git-worktree"] [role="list"][aria-label] > [role="listitem"] > [role="list"]:not([aria-label]) > [role="listitem"] > div:first-child:has(> div[data-settings-control=""]) > div:first-child > span:first-child',
  MACHINE_TOKEN_NAME_SELECTOR,
  // A machine in the dialog that installs bb's CLI skills on machines: the
  // name after the machine's checkbox and status dot.
  `${MACHINE_CHECKBOX_SELECTOR} ~ ${STATUS_DOT} + span`,
  // A machine in Settings' card of several machines that need attention
  // (bb 0.52 SettingsView, the warning card of ToolsView `$o`): the name
  // above bb's "Offline", "Cleanup failed" or "Cleanup failed: <message>"
  // (#268). A name may read like one of those ("Creating Lab…").
  'section[class~="border-warning-text/30"] > ul > li > p[class~="font-medium"]:first-child',
].join(",");

/**
 * Elements whose own text (their text nodes, not what their child elements
 * hold) is a machine's name: the heading of a machine's group in the
 * composer's machine list when bb shows that machine's environments alone
 * (its options are "provider:<host id>:<provider>", or bb's one disabled
 * "host-unavailable" with the reason when the machine cannot run work).
 * With several machines the heading holds the name in a span with bb's
 * "this machine" beside it, kept by `MACHINE_NAME_SELECTOR`; this one leaves
 * those alone.
 */
export const MACHINE_NAME_TEXT_SELECTOR = [
  '[cmdk-group]:has([role="option"][data-value^="provider:host_"]) > [cmdk-group-heading]',
  '[cmdk-group]:has([role="option"][data-value="host-unavailable"]) > [cmdk-group-heading]',
].join(",");

/**
 * Elements whose `aria-label` is nothing but a machine's name, while they
 * hold bb's labels too: a machine in the composer's machine picker (its
 * value "machine:<id>", "this machine" beside the name). The hint stays as
 * bb wrote it; the name inside is kept by `MACHINE_NAME_SELECTOR`.
 */
export const MACHINE_NAME_LABEL_SELECTOR = '[role="option"][data-value^="machine:"]';

/**
 * What bb itself writes in the header of a machine's group
 * (`MACHINE_GROUP_NAME_SELECTOR`, and its row in the thread list's
 * customize list, `MACHINE_CUSTOMIZE_NAME_SELECTOR`) when it no longer
 * knows the machine: a
 * label of bb's, translated as one. A machine a person named exactly so
 * reads as bb's label there, and only there.
 */
export const MACHINE_NAME_FALLBACKS: readonly string[] = ["Unknown machine"];

/** bb's card of a question an agent asks, while it waits for the answer (bb 0.52). */
export const QUESTION_CARD_SELECTOR = 'section[data-testid="user-question-banner"]';

/** bb's card of an approval an agent waits for (bb 0.52). */
export const APPROVAL_CARD_SELECTOR = 'section[data-testid="approval-banner"]';

/**
 * bb's card of a plan an agent waits to have approved (bb 0.52, a plan
 * mode's "Ready to code?"): the same shell as the approval card, its body
 * the plan.
 */
export const PLAN_REVIEW_CARD_SELECTOR = 'section[data-testid="plan-review-banner"]';

/** bb's title of the plan card when the provider gives no reason (bb 0.52). */
export const PLAN_REVIEW_TITLE = "Ready to code?";

/**
 * A plugin's form of an agent's question (#359, bb 0.52 thread-detail `jJ`
 * in its shell, `section[data-testid="plugin-interaction-shell"]` inside
 * bb's `plugin-request-banner`): ask-user-question's, Codex's question
 * (provider-codex `async-question`) and a Pi extension's choice
 * (provider-pi `extension-ui`, a select). Each plugin brings bb's own
 * question form (`[data-question-form]`): its tabs, its fieldset, its
 * options and its answer field are those of bb's question card.
 */
export const PLUGIN_QUESTION_FORM_SELECTOR = '[data-testid="plugin-request-banner"] [data-question-form]';

/** The forms whose questions and options are the agent's: bb's question card and a plugin's form. */
export const QUESTION_FORM_SELECTOR = `${QUESTION_CARD_SELECTOR},${PLUGIN_QUESTION_FORM_SELECTOR}`;

/** `selector` inside each form of `QUESTION_FORM_SELECTOR`, as one selector list. */
export const inQuestionForms = (selector: string): string =>
  [QUESTION_CARD_SELECTOR, PLUGIN_QUESTION_FORM_SELECTOR].map((form) => `${form} ${selector}`).join(",");

/**
 * The label of a question's tab in the question card or a plugin's form
 * (an agent that asks several questions at once): the short label the agent
 * gave the question, or bb's own "Question 2" when it gave none
 * (`questionTabFallback`; Codex's form labels every question so).
 */
export const QUESTION_TAB_LABEL_SELECTOR = inQuestionForms("[data-question-tabs] button > span");

/**
 * What bb writes as the short label of the question at `position` (1 for
 * the first tab) when the agent gave none: bb's label, translated as one.
 * A short label the agent wrote exactly so, in the same tab, reads as bb's
 * label there, and only there; "Question 7" on the first tab is the
 * agent's.
 */
export const questionTabFallback = (position: number): string => `Question ${position}`;

/**
 * Elements that hold what an agent wrote into the card of its question (bb
 * 0.52), and into a plugin's form of its question (#359,
 * `PLUGIN_QUESTION_FORM_SELECTOR`). The agent writes in whatever language
 * it likes, and an option that reads like a label ("Red", "Yes", "Cancel")
 * is its answer to offer, not bb's label. Part of `USER_CONTENT_SELECTOR`.
 * The question as the card or the form shows it is bb's MarkdownPreview
 * (a plugin's, the SDK's `Markdown`), protected as a message
 * (`[data-markdown-preview]`); the `title` of a question's tab, the
 * question again, is kept by the translator (`AGENT_TITLE_SELECTOR`). The
 * card's own labels ("Question", "Optional", "Other…", "Submit answer",
 * "Cancel", "1 of 2") are not listed and stay translated.
 */
export const AGENT_CONTENT_SELECTOR = [
  // The question for screen readers: a visually hidden legend.
  inQuestionForms("fieldset > legend"),
  // An option the agent offers: its label, its description (with the
  // description's `title` in the compact card) and its shortcut digit.
  // bb's own "Other…" has the same markup without the `div` around it.
  inQuestionForms("fieldset > div > div > button[aria-pressed]"),
  QUESTION_TAB_LABEL_SELECTOR,
  // The headline of a tool call an agent asks to run (the approval card of
  // an ACP agent's tool call): what the tool is to do, as the provider
  // wrote it ("npm test"), or the tool's name.
  '[data-testid="tool-use-ask"] > div:first-child > span.font-mono',
].join(",");

/**
 * Elements whose `title` is a question as the agent wrote it, while they
 * hold a label that may be bb's: a question's tab (`QUESTION_TAB_LABEL_SELECTOR`).
 */
export const AGENT_TITLE_SELECTOR = inQuestionForms("[data-question-tabs] button");

/**
 * The title of the approval card: in the compact card (a child thread's
 * question shown in its parent) the `h3` itself, in the full card the
 * button inside it that folds and unfolds a long title. Both carry the
 * title as their `title` too, but for the unfolded button's "Click to
 * collapse". bb shows the reason the agent's provider gives for the
 * approval there, or its own title when there is none (approval-card.ts).
 */
export const APPROVAL_TITLE_SELECTOR = [APPROVAL_CARD_SELECTOR, PLAN_REVIEW_CARD_SELECTOR]
  .flatMap((card) => [`${card} h3`, `${card} h3 > button`])
  .join(",");

/**
 * The body of the approval card of a tool call (an ACP agent's permission
 * request): there bb's title when the provider gives no reason is the
 * tool's label ("Running command").
 */
export const APPROVAL_TOOL_SELECTOR = '[data-testid="tool-use-ask"]';

/** The body of the approval card of a command: the command and its detail lines. */
export const APPROVAL_COMMAND_SELECTOR = '[data-testid="command-preview"]';

/** bb's title of the approval card of a command when the provider gives no reason (bb 0.52). */
export const COMMAND_TITLE = "Do you want to run this command?";

/** bb's title of the approval card of file changes when the provider gives no reason. */
export const FILE_CHANGE_TITLE = "Do you want to make these changes?";

/** bb's title of the approval card of a permission when the provider gives no reason. */
export const PERMISSION_TITLE = "Do you want to grant this permission?";

/**
 * bb's titles of the approval card when the provider gives no reason (bb
 * 0.52, thread-detail): for a command, file changes, and a permission.
 * Each is bb's only on its own kind of card (approval-card.ts).
 */
export const APPROVAL_TITLES: readonly string[] = [COMMAND_TITLE, FILE_CHANGE_TITLE, PERMISSION_TITLE];

/**
 * The detail lines of the approval card: one text node per `li`, a label
 * of bb's and a value ("Item: <id>", "Action: <action>", "Write root:
 * <path>", "Session grant: Network access"). Translated by their label only
 * (approval-card.ts), never by the generic templates.
 */
export const APPROVAL_DETAIL_SELECTOR = `${APPROVAL_CARD_SELECTOR} li`;

/**
 * The title of a row in a thread's timeline (bb 0.52 thread-detail `bL`):
 * a span whose `title` is the row's text, holding the row's pieces, a span
 * each, with a space between them. A question's row reads bb's lead, then
 * the question as the agent wrote it (agent-words.ts).
 */
export const TIMELINE_TITLE_SELECTOR = "[data-timeline-row-id] span[title]";

/**
 * The icons of bb's rows of an operation whose titles are bb's sentences
 * around a provider's values (bb 0.52 thread-detail `hW`): a warning or a
 * deprecation ("Model fallback: <model> → <model>"), an interruption, a
 * compaction, a context cleared. No row of an agent's work has them.
 */
const OPERATION_ROW_ICONS: readonly string[] = ["AlertTriangle", "AlertCircle", "CircleArrowShrink", "Clean"];

/**
 * The title of a timeline row of an agent's work after the row's leading
 * icon (#358, bb 0.52 thread-detail `kL`, `sI` and `bL` in `span.inline-flex`;
 * the icon an `svg` or a plugin's `span`, both `[data-icon-root]`): every
 * row of an agent's work has one, and so do bb's rows of an operation,
 * whose own icons (`OPERATION_ROW_ICONS`) this leaves out; a reasoning's
 * is in. A closed step's summary, a turn and an error have none. Such a
 * row of one piece has no lead of bb's to tell it by: a command's
 * description (`Hf`) has the markup of a provider's label of a tool
 * (`Bf`), so it is read by exact entries only (translator.ts).
 */
export const ICON_ROW_TITLE_SELECTOR =
  `[data-timeline-row-id] span[class~="inline-flex"] > [data-icon-root]:first-child` +
  OPERATION_ROW_ICONS.map((icon) => `:not([data-icon="${icon}"])`).join("") +
  " + span[title]";

/**
 * The title of a reasoning row (#358, bb 0.52 thread-detail `Ap`: its icon
 * `hW("reasoning")`, `AiBrain01`, the only row with it): bb's "Thinking…"
 * or "Thought", or the heading of the agent's reasoning while it runs
 * (agent-words.ts `isReasoningHeading`). A heading comes from the
 * reasoning's text, so its row unfolds and always has this markup.
 */
export const REASONING_TITLE_SELECTOR = `[data-timeline-row-id] span[class~="inline-flex"] > [data-icon="AiBrain01"]:first-child + span[title]`;

/**
 * The title of the ongoing indicator below a thread's timeline while the
 * agent thinks (#358, bb 0.52 thread-detail `SG`: a `kL` in `div.mt-4`,
 * its header `min-h-7` and without an icon, outside the timeline's rows):
 * bb's "Thinking…" or the heading of the agent's reasoning
 * (agent-words.ts `isReasoningHeading`). Otherwise bb shows its
 * "Working..." in a plain `div` instead.
 */
export const ONGOING_TITLE_SELECTOR =
  'div[class~="mt-4"] > div > div[class~="group/timeline-row"] > [class~="min-h-7"] > span > span[class~="inline-flex"] > span[title]';

/**
 * The glyphs bb's providers give a tool whose label they build from its
 * name (#358, bb 0.52): `Toolbox` (`toolPresentation` of Claude Code, Codex,
 * ACP and the app's own; ACP's tools of no kind), `UserRound` (Codex's
 * collab tools), and the glyphs of ACP's other kinds of tool
 * (`toolKindPresentation`). ACP's `Terminal`, a tool that runs a command,
 * is left out: a command's row has that glyph too, with the agent's
 * description as its one piece.
 */
const TOOL_ROW_ICONS: readonly string[] = [
  "Toolbox",
  "UserRound",
  "FileText",
  "EditFile",
  "Trash2",
  "FolderEdit",
  "Search",
  "Brain",
  "Globe",
  "SlidersHorizontal",
];

/**
 * The title of a tool's row of one piece whose label a provider may have
 * built from the tool's name (#358, bb 0.52 thread-detail `Bf` without a
 * title, `TOOL_ROW_ICONS`). The name hints of `tool-row` read its label
 * (translator.ts).
 */
export const TOOL_ROW_TITLE_SELECTOR = TOOL_ROW_ICONS.map(
  (icon) => `[data-timeline-row-id] span[class~="inline-flex"] > [data-icon="${icon}"]:first-child + span[title]`,
).join(", ");

/**
 * The title of a timeline row in the row's header: in the `inline-flex`
 * span, right after the row's icon if it has one (bb 0.52 thread-detail
 * `kL`, `uI`, with `bL`), or, in a system row that does not unfold, in the
 * two `block` spans that clamp it to two lines (`uI` with `SL`, `bL` with
 * `wrap`).
 */
export const ROW_HEADER_TITLE_SELECTOR =
  'span[class~="inline-flex"] > span[title], span[class~="inline-flex"] > span[class~="flex-1"] > span[class~="block"] > span[title]';

/**
 * What a timeline row's id (`data-timeline-row-id`, nearest) holds in a
 * work summary's row (#378, bb 0.52 thread-detail `Ld`:
 * `<thread>:<turn>:work-summary:<its first step's id>`): a bundle of an
 * agent's steps, or a closed step. Such a row has no icon (`_W`). A
 * bundle's title of one piece is bb's verb alone ("Working", "Worked",
 * `Pd`) or, in bb harness's rollup while its turn runs (`wp`, the
 * provider's `experimental_activeTurnDisplay: "rollup"`), the ongoing
 * indicator's label (`xG`: "Working...", "Thinking…", or the heading of
 * the agent's reasoning) or its latest step's own title while that step
 * runs (`Cp`: a command's description, a provider's label of a tool),
 * with that step's decorations. A closed step's summary is in bb's
 * summary tone (`SUMMARY_TONE_SELECTOR`) and keeps its templates.
 */
export const WORK_SUMMARY_ROW_ID = ":work-summary:";

/** bb's summary tone of a timeline row's piece (bb 0.52 `uL("summary")`): a closed step's summary, a row in it. */
export const SUMMARY_TONE_SELECTOR = '[class~="text-subtle-foreground"]';

/**
 * A timeline row's id (`data-timeline-row-id`, nearest) of a warning's or
 * an error's row (#380), told by the id because such a row is drawn two
 * ways: unfolding with a detail (`kL`), and without one in the two spans
 * of a system row (`SL`). Ids (bb 0.52, nested ones after their parent's
 * `<row>:child:`):
 *
 * - `<thread>:op:warning:<seq>` and `<thread>:op:deprecation:<seq>`
 *   (`parseOperationMessage`, the icon `AlertTriangle`): bb's own title
 *   ("Model fallback: <model> → <model>", "Deprecation notice",
 *   "Configuration warning", "Warning"), a provider plugin's summary
 *   ("Model refused the request", "<tool> was denied automatically") or
 *   the provider's own summary as it came;
 * - `<thread>:error:<seq>` (`parseErrorMessage`, an error's or a
 *   reconnect's row, no icon): bb's title (`buildTimelineErrorDisplay`: a
 *   provider error's category, "Provider error", "System error", one of the
 *   server's own errors, Codex's "Reconnecting... 2/5", which bb shows only
 *   in that shape), a provider plugin's message or the provider's own,
 *   with bb's status "error" after it.
 */
export const NOTICE_ROW_ID = /:(?:op:(?:warning|deprecation)|error):\d+$/;

/** The id's end of an error's or a reconnect's row among them (`NOTICE_ROW_ID`). */
export const ERROR_ROW_ID = /:error:\d+$/;

/**
 * The id's end of a warning's row among them (`NOTICE_ROW_ID`), whose body
 * is read (#394, translator.ts `rowDetail`): a deprecation's row holds
 * only the provider's summary and details there.
 */
export const WARNING_ROW_ID = /:op:warning:\d+$/;

/**
 * A timeline row's id (nearest) of a diagnostic event's row (#385, bb 0.52
 * server `parseOperationMessage`, shown only with Settings' "Show
 * diagnostic events"; no icon, `hW`): `<thread>:op:provider-unhandled:<seq>`
 * ("Unhandled <provider> event", the provider's display name or id) and
 * `<thread>:op:provider-environment:<seq>` ("Provider environment
 * resolved"); the detail is the provider's raw event or its environment.
 */
export const DIAGNOSTIC_ROW_ID = /:op:provider-(?:unhandled|environment):\d+$/;

/**
 * A timeline row's id (nearest) of a generic operation's row (#385, bb
 * 0.52 server `parseOperationMessage`, `operationKindForMessage`
 * "generic", no icon): `<thread>:op:operation:<seq>` (`system/operation`,
 * `threadOperationTitle`: "Folders missing on this machine", "Context
 * cleared", "Ownership change completed", "Operation interrupted", or
 * "<Operation> <status>" built from an operation's raw name and status,
 * "Environment directory update completed") and
 * `<thread>:op:provider-turn-watchdog:<seq>` ("Provider turn stopped
 * responding"). A parent change's row has the first id too, with an icon
 * and three pieces.
 */
export const OPERATION_ROW_ID = /:op:(?:operation|provider-turn-watchdog):\d+$/;

/**
 * A timeline row's id (nearest) of a thread's setup row (#418, bb 0.52
 * server `parseOperationMessage`, `op(…, "thread-provisioning", …)`, the
 * icon `Terminal`): `<thread>:op:thread-provisioning:<seq>`, titled
 * "Provisioning thread", "Provisioned thread", "Provisioning thread
 * failed" or "… interrupted". Its body (`buildTimelineOperationDetail`)
 * is the setup's steps and output, one per line, then bb's line of how
 * long it took.
 */
export const SETUP_ROW_ID = /:op:thread-provisioning:\d+$/;

/**
 * The detail of a system row in the row's body (bb 0.52 thread-detail
 * `QU`, in the card `aV`): a `pre`, the detail whole as one text. Protected
 * like any `pre`, but in an error's row (`ERROR_ROW_ID`, #385), a
 * warning's (`WARNING_ROW_ID`) and an operation's (`OPERATION_ROW_ID`,
 * #394), where bb's own details and sentences are read, and in a thread's
 * setup row (`SETUP_ROW_ID`, #418), where bb's steps are read line by line
 * (translator.ts `rowDetail`).
 */
export const ROW_DETAIL_SELECTOR = 'pre[class~="whitespace-pre-wrap"][class~="font-mono"]';

/**
 * bb's status in a row of a thread's timeline (bb 0.52 thread-detail `yL`,
 * `mL`): the last span of a decoration right in the row's title, mono and
 * dimmed (`ml-px opacity-75`): "error" or "interrupted" after a single row
 * (#271), with the duration before it in a span of its own, or a work
 * summary's counts ("2 errors, 1 interrupted", #264) as its only span.
 * The row's pieces are dimmed otherwise (`opacity-70`) and never mono.
 */
export const TIMELINE_ROW_STATUS_SELECTOR =
  `${TIMELINE_TITLE_SELECTOR} > span[class~="whitespace-pre"] > span[class~="font-mono"][class~="ml-px"][class~="opacity-75"]:last-child`;

/**
 * A thread's title in a row of a thread's timeline (#202): a piece that
 * links to a thread, its text the title (bb 0.52 thread-detail `gL`, `hL`:
 * a plain link around bb's title component, without `.bb-thread-title`).
 * The row of a parent change reads "<thread> assigned to <parent>" (also
 * "released from", "transferred to") with both threads as links, and a
 * notice about a child ("<thread> needs attention", "<thread> assigned to
 * you") leads with one. bb gives a row's piece a link only for a thread
 * (`link.kind` is only ever "thread"), its href always `/threads/<id>` or
 * `/projects/<id>/threads/<id>`; bb's own fallback "parent" is no link.
 * Part of `USER_CONTENT_SELECTOR`; the row's `title` hint, which holds the
 * titles too, is kept where the row shows one (translator.ts).
 */
export const TIMELINE_THREAD_LINK_SELECTOR = `${TIMELINE_TITLE_SELECTOR} > a[href*="/threads/"]`;

/**
 * A file's or a folder's row in the Monaco editor's file list (#225, bb
 * 0.52 `It` in `monaco-editor/dist/app.js`, a file opened in a thread's
 * panel, then "Show in files"): a button whose `title` is the path, with an
 * empty span for a folder's chevron and the name in a `span.truncate`, its
 * classes `h-6` and `text-left`, which no other button of the plugin has.
 * The button holds nothing of bb's but the chevron, so the name and the path
 * in its hint stay as written. No `:has()`: jsdom's selector engine, which
 * the tests run on, slows down markedly with one in this list. Part of
 * `FILE_NAME_SELECTOR`.
 */
export const MONACO_FILE_ROW_SELECTOR = '[data-bb-plugin="monaco-editor"] button[title][class~="h-6"][class~="text-left"]';

/**
 * A file's or a folder's name where bb 0.52 shows it as a text of its own
 * (#204), so that a file named "Settings" or "Changes" keeps its name. Each
 * place in bb 0.52's markup:
 *
 * - The thread's Info panel, a changed file of the Git plugin ("Uncommitted
 *   files", a commit's "Files changed"): a tree row (the plugin SDK's
 *   `TreeRow`) whose leading icon is an image labelled with the file's
 *   status ("Modified"), the only tree row of bb's with a labelled icon;
 *   its button shows the base name, its `title` "<status> · <path>".
 * - The Info panel's thread storage: a file's tree row, its button's
 *   `title` "Open <path>" (the only tree row of bb's whose title says so),
 *   and a folder's, whose name bb wraps in a dimmed span of its own, in a
 *   button (or, while searching, a span) whose `title` is the folder's path.
 * - The Git plugin's Diff tab: a repository's header above its files when
 *   the diff spans several (`data-repo-header`), its name first.
 * - A new tab's file search: a result's name, the button's id tells a file
 *   of the folder, of the thread storage, a path on the machine and a recent
 *   file apart from bb's actions ("file-search-result-start-terminal").
 * - The folder browser of a project on another machine: a file's or a
 *   folder's name in its row of the virtualized list (`data-index`; a
 *   toast's `li` has one too, and is no such row), and a folder's name in
 *   the path above the list, a button between "Go to parent folder" and
 *   "Edit path" (their icons, `ArrowUp` and `Edit`, sit together in no
 *   other bar of bb's).
 * - A file preview of a file bb cannot show: the name above its type and
 *   size, in the card whose link downloads it.
 * - A file preview's tab in the panel beside a thread: its name and its
 *   `title` (the name, for a file of a folder followed by its workspace
 *   and source in parentheses), on the select button that bb gives a
 *   wider gap for a touch's close button only where the tab is a file
 *   preview and the strip shows its tabs in full; the compact strip, which
 *   gives every tab that gap, adds a gap of its own (`pl-9`), so its tabs,
 *   all kinds of them, are no such place.
 * - The Monaco editor's file list (#225): a row's button, the name and the
 *   path in its `title` (`MONACO_FILE_ROW_SELECTOR`).
 * - A file preview of an image (#440, FilePreview `Ie`): the image's `alt`,
 *   the file's path, in the button that opens it in full screen (its
 *   `aria-label` "Open <path> in full screen preview" is bb's template
 *   around the path). A viewed image's row in the timeline has a button of
 *   the same classes, its image's `alt` empty. And of a video (`Le`): the
 *   video's `title`, the path.
 *
 * Elsewhere bb shows a path through its path component, between two
 * left-to-right marks (`‎`), which no key matches: the timeline's diffs
 * and file rows (#186), the Diff tab's file headers, a file preview's
 * header, the composer's changed files; its `title` hint is kept by the
 * translator (`PATH_TITLE_SELECTOR`). Part of `USER_CONTENT_SELECTOR`.
 */
export const FILE_NAME_SELECTOR = [
  'section[data-info-section] li:has(> span[role="img"][aria-label]) > span > button:first-child',
  'section[data-info-section] li > span > button[title^="Open "]:first-child',
  "section[data-info-section] li > span > :is(button, span)[title]:first-child:has(> span.text-subtle-foreground:only-child)",
  "[data-repo-header] > span:first-child",
  'button[id^="file-search-result-workspace-"] > div > span.truncate',
  'button[id^="file-search-result-thread-storage-"] > div > span.truncate',
  'button[id^="file-search-result-host-"] > span > span.truncate',
  'button[id^="file-search-result-recent-"] > span > span.truncate',
  "li[data-index]:not([data-sonner-toast]) > span[title]",
  "li[data-index]:not([data-sonner-toast]) > button > span[title]",
  "div:has(> a[download]) > div > p.font-medium:first-child",
  'div:has(> button [data-icon="ArrowUp"]):has(> button [data-icon="Edit"]) > div > span > button',
  '[data-tab-pill] > button[class~="max-md:pointer-coarse:pl-3.5"]:not([class~="max-md:pointer-coarse:pl-9"]) > span.truncate',
  MONACO_FILE_ROW_SELECTOR,
  'button[class~="block"][class~="w-full"][class~="cursor-zoom-in"] > img',
  'div[class~="pt-4"] > video[title][class~="w-full"][class~="bg-black"]',
].join(",");

/**
 * bb's path component, which shows a path between two left-to-right marks
 * (`‎`) in a `span` of its own (`dir="rtl"`, so a long path is cut at its
 * start), and the button around it where the path opens something: its
 * `title` is the path, the path's own text even where the button shows
 * bb's label ("Open file"). bb 0.52 gives it one in the Diff tab's and the
 * timeline's diff headers (the file, a renamed file's old path), and a path
 * at the top of a folder reads like a key ("Settings"). The translator
 * keeps such a hint where the span's text is wrapped in the marks.
 */
export const PATH_TITLE_SELECTOR = 'span[dir="rtl"][title], button[title]:has(> span[dir="rtl"]:only-child)';

/**
 * bb's own labels that its path component shows in place of a path
 * (bb 0.52: the Git plugin's Diff tab, `Mg` with a `displayName`, after
 * "This diff was truncated for display.", "Too large to display (…)" and
 * "No renderable diff for this file."). The component writes them between
 * the two left-to-right marks too, so no key matches them as they stand
 * (`pathComponentLabel`).
 */
export const PATH_COMPONENT_LABELS: readonly string[] = ["Open file", "Show full diff"];

/**
 * The span of bb's path component as the only child of the button that
 * opens the path: the one shape in which bb shows a label of its own there
 * (`PATH_COMPONENT_LABELS`), with the path as the button's `title`.
 */
export const PATH_LABEL_SELECTOR = 'button[title] > span[dir="rtl"]:only-child';

/** The mark bb's path component puts before and after what it shows. */
export const PATH_MARK = "\u200E";

/**
 * The label of `PATH_COMPONENT_LABELS` that bb's path component shows in
 * `text` (exactly as bb wrote it: the label between the two marks), where
 * `path` is the `title` of its button; `null` when the text is anything
 * else, or when the path's last part (after the last slash or backslash)
 * reads like the label. The same component heads a file's diff with the
 * file's label, its path or its name: a file "Open file" shows its own
 * name there, which stays as written. A folder of that name is no file's
 * label, so the actions below its files are translated.
 */
export function pathComponentLabel(text: string, path: string): string | null {
  if (text.length < 3 || !text.startsWith(PATH_MARK) || !text.endsWith(PATH_MARK)) return null;
  const label = text.slice(PATH_MARK.length, -PATH_MARK.length);
  if (!PATH_COMPONENT_LABELS.includes(label)) return null;
  if (path.split(/[\\/]/).filter((part) => part.length > 0).at(-1) === label) return null;
  return label;
}

/**
 * A row of a new tab's file search whose `title` is the file's path (a path
 * on the machine, a recent file): its name is kept (`FILE_NAME_SELECTOR`),
 * and so is the hint, a relative path that may read like a key
 * ("Settings"), while bb's labels in the row ("open") are translated.
 */
export const FILE_PATH_TITLE_SELECTOR = 'button[id^="file-search-result-host-"], button[id^="file-search-result-recent-"]';

/**
 * Where a child thread's card sits in the panel around it: bb's own card in
 * a box, or a plugin's request in bb's wrapper of its own inside the box
 * (`plugin-request-banner`, #359).
 */
const CHILD_CARD_PATHS = [
  'div > section[data-presentation="inline"]',
  'div > div[data-testid="plugin-request-banner"] > section[data-presentation="inline"]',
];

/**
 * Around a child thread's card that a parent thread shows in line (bb 0.52
 * thread-detail `_Y`): the line "<child's title>: <prompt>" (and the
 * arrows between several), then the card (`CHILD_CARD_PATHS`).
 */
export const CHILD_PANEL_SELECTOR = CHILD_CARD_PATHS.map((path) => `div:has(> ${path})`).join(",");

/** The card in that panel, from the panel. */
export const CHILD_CARD_IN_PANEL = CHILD_CARD_PATHS.map((path) => `:scope > ${path}`).join(",");

/**
 * The child thread's title in that line: a plain link to the child, not
 * bb's ThreadTitle, its text the title as ThreadTitle shows it (or bb's
 * "Thread <id>" for a thread without one, as there). Told by the line
 * itself, whatever card comes with it (a plugin's form sits in a wrapper
 * of its own, a card may come later): the paragraph's height limit is
 * that line's alone in bb 0.52. Part of `USER_CONTENT_SELECTOR`.
 */
export const CHILD_TITLE_SELECTOR = 'p[class~="max-h-[calc(5lh+0.125rem)]"] > a[href*="/threads/"]:first-child';

/**
 * The name above a folder's path on a project's settings page (a machine's
 * checkout of the project and its extra folders, bb 0.52
 * ProjectDetailSettingsView): bb's settings row (`role="listitem"`), its
 * title the path's last segment ("Settings" of `/home/me/Settings`), its
 * description the whole path in `span.block.truncate.font-mono`, a shape no
 * other settings row has. Part of `USER_CONTENT_SELECTOR`.
 */
export const FOLDER_ROW_NAME_SELECTOR =
  '[role="listitem"] > div:first-child:has(> div > div > span.block.truncate.font-mono) > div.break-words > span:first-child';

/**
 * The prompt in that line, after the link to the child thread: the
 * question, the provider's reason, the command or the tool, as the agent or
 * its provider wrote it, or bb's own words for a card without one
 * (agent-words.ts).
 */
export const CHILD_PROMPT_SELECTOR = CHILD_CARD_PATHS.map((path) => `div:has(> ${path}) > div:first-child > p > a + span:last-child`).join(",");

/**
 * The plan of a provider's account on Settings → Usage (bb 0.52's
 * `provider-usage` plugin): the badge at the end of the account's header,
 * the plan's name as the provider reports it ("Max", "Pro (20x)",
 * "Prolite"). "Max", "Team" or "Free" are keys of most dictionaries, but
 * there they are names (#178). Part of `USER_CONTENT_SELECTOR`. The header's
 * first child is a `div` (icon, provider, account), so without a plan
 * nothing matches.
 */
export const PROVIDER_PLAN_SELECTOR =
  'section[class~="@container/usage-settings"] section[aria-labelledby] > div:first-child > span:last-child';

/**
 * The usage panel at the bottom of the sidebar (bb 0.52's `provider-usage`,
 * its "sidebar footer card"): the tab panel after the panel's header, its
 * next sibling. (`~`, not `+`: jsdom's selector engine, which the tests
 * run on, rejects `[a] + [b]` after `PROVIDER_PLAN_SELECTOR` in one list.)
 */
export const USAGE_PANEL_SELECTOR = '[data-provider-usage-header] ~ [role="tabpanel"]';

/**
 * A usage window in the usage panel, the only button there that bb gives
 * `aria-expanded` (bb 0.52), with a hint or without (bb may take one away):
 * a button whose `title` ("<window> · <reset>") and `aria-label`
 * ("<window>: <usage>. <reset>") join the
 * window's name, a model's name and the reset time in one string. Its hints
 * are translated only as a whole, by bb's frame with each part bb's
 * (usage-panel.ts), or stay as bb wrote them: a template for one part
 * ("Weekly · {name}") would leave the rest English or take a model named
 * like a label for bb's label (#193).
 */
export const USAGE_PANEL_WINDOW_SELECTOR = `${USAGE_PANEL_SELECTOR} button[aria-expanded]`;

/**
 * The texts of a usage window's button that bb shortens (usage-panel.ts):
 * its short name ("5h", "7d · Opus"), the first span of its row, and the
 * time left until the reset ("2h 33m"), the last, hidden from screen
 * readers. The row's percentage ("42", "%") has no words.
 */
export const USAGE_WINDOW_NAME_SELECTOR = `${USAGE_PANEL_WINDOW_SELECTOR} > span:first-child > span:first-child`;
export const USAGE_WINDOW_LEFT_SELECTOR = `${USAGE_PANEL_WINDOW_SELECTOR} > span:first-child > span[aria-hidden="true"]:last-child`;

/**
 * The plan of an account in the usage panel: the badge after the
 * account's name (`h3`) in its header, the plan's name as the provider
 * reports it ("Max", "Team"), a name like `PROVIDER_PLAN_SELECTOR` on
 * Settings → Usage (#193). Part of `USER_CONTENT_SELECTOR`. Without a plan
 * nothing follows the `h3`.
 */
export const USAGE_PANEL_PLAN_SELECTOR = `${USAGE_PANEL_SELECTOR} section[aria-label] > div:first-child > h3 + span`;

/**
 * An account in the usage panel (bb 0.52 `provider-usage/app` `mt`), the
 * only `section` there: its `aria-label` is the account's name, after the
 * provider's name where the panel shows the accounts of all providers
 * ("Claude Code Personal"). Both are names (`ACCOUNT_NAME_SELECTOR`), and
 * bb writes no word of its own there, so the hint stays as bb wrote it
 * (translator.ts, `keptHint`).
 */
export const USAGE_PANEL_ACCOUNT_SELECTOR = `${USAGE_PANEL_SELECTOR} section[aria-label]`;

/**
 * A tab of the usage panel's header where the panel shows more than one
 * provider (bb 0.52 `provider-usage/dist/app.js`, the tab list "Usage
 * provider"): "All accounts" (bb's, with its text "All"), then a tab per
 * provider (`ft`), an icon without text whose `aria-label` is the
 * provider's `displayName` and whose `title` is that name or bb's warning
 * "<name>: an account usage window is at least 80% used." (or 95%). The
 * `aria-label`, and a `title` that is the name, are kept as written, as the
 * account's name keeps the provider's name (`ACCOUNT_NAME_SELECTOR`;
 * translator.ts, `keptHint`); the warning is translated around the name by
 * the name hints of the place `usage-tab` (translator.ts, `namePlace`;
 * #273, tier 2, part 4). It is told from "All accounts" by its fixed
 * width, `w-7` (bb's tab of all accounts is `px-2`); not by its text, since
 * a provider's own icon may hold some (an `svg`'s `title`).
 */
export const USAGE_PROVIDER_TAB_SELECTOR = '[data-provider-usage-header] > [role="tablist"] > button[role="tab"][class~="w-7"]';

/**
 * bb's labels of the pickers of a usage location (#217, bb 0.52's
 * `provider-usage`), read in English as bb wrote them, under a translation
 * of ours: the usage panel's button reads "Usage machine: <name>" while it
 * shows a machine or a usage source ("Usage machine" and bb's "Usage"
 * without one); Settings → Usage's button reads "Usage source", and so does
 * the heading of the drawer either menu opens in on a phone. No other
 * picker or menu of bb's has these labels.
 */
export const USAGE_MACHINE_LABEL = "Usage machine";
export const USAGE_SOURCE_LABEL = "Usage source";

/** The leading icon of a usage location: a machine's `Laptop`, a usage source's `Layers` (an Account Pooler). */
const USAGE_LOCATION_ICONS = ["Laptop", "Layers"].map((icon) => `[data-icon="${icon}"]:first-child`);
/** bb 0.43's dot of a machine's status before its name in the usage panel's menu. */
export const USAGE_STATUS_DOT = 'span[aria-hidden="true"][class~="rounded-full"]:first-child';

/**
 * Where a picker of a usage location shows a machine's name or a usage
 * source's label (an Account Pooler's own label, else the plugin's name),
 * by bb 0.52's markup; the translator checks bb's label of the picker
 * (`USAGE_MACHINE_LABEL`, `USAGE_SOURCE_LABEL`):
 *
 * - the usage panel's button (`provider-usage/dist/app.js` `gt`), in the
 *   panel's header: its `truncate` span, the name or bb's "Usage", the
 *   button's `aria-label` "Usage machine: <name>" with a name (bb 0.43
 *   nests the span one deeper, its button right in the header);
 * - Settings → Usage's button (the settings chunk `Q`): the location's icon,
 *   the name in a `truncate` span, bb's chevron;
 * - an item of either menu (a portal: a Radix menu labelled by its button,
 *   on a phone a drawer labelled by its heading): the location's icon, the
 *   name in a `truncate` span, then bb's check mark; in bb 0.43 a span
 *   with the machine's status dot first, the name, bb's "Offline".
 */
/** The usage panel's picker of a usage location, in the panel's header. */
export const USAGE_PANEL_PICKER_SELECTOR = '[data-provider-usage-header] button[aria-haspopup="menu"]';
export const USAGE_PICKER_BUTTON_NAME_SELECTOR = `${USAGE_PANEL_PICKER_SELECTOR} span[class~="truncate"]`;
export const USAGE_SOURCE_BUTTON_NAME_SELECTOR = USAGE_LOCATION_ICONS.map(
  (icon) => `button[aria-haspopup="menu"] > ${icon} + span[class~="truncate"]`,
).join(",");
export const USAGE_PICKER_ITEM_NAME_SELECTOR = [
  ...['[role="menuitemradio"]', '[role="menuitem"]'].flatMap((item) =>
    USAGE_LOCATION_ICONS.map((icon) => `${item} > ${icon} + span[class~="truncate"]`),
  ),
  `[role="menuitemradio"] > span > ${USAGE_STATUS_DOT} + span[class~="truncate"]`,
].join(",");
export const USAGE_PICKER_NAME_SELECTOR = [
  USAGE_PICKER_BUTTON_NAME_SELECTOR,
  USAGE_SOURCE_BUTTON_NAME_SELECTOR,
  USAGE_PICKER_ITEM_NAME_SELECTOR,
].join(",");

/**
 * The message of a notice of the usage panel and Settings → Usage (#219):
 * bb's status line (`provider-usage` `ut` in the panel's tab panel, `Pm` in
 * Settings → Usage's section), an icon first, then the message in a span.
 * bb writes its own sentences there, the machine's state among them
 * ("<machine> is offline. Showing last update."), never a provider's
 * message, which goes into an account's note (a `p`).
 */
export const USAGE_NOTICE_SELECTOR = [
  '[data-provider-usage-header] ~ [role="tabpanel"]',
  'section[class~="@container/usage-settings"]',
]
  .map((view) => `${view} [role="status"] > svg[data-icon]:first-child + span`)
  .join(",");

/** An account's card on Settings → Usage (the `provider-usage` settings chunk `X`), named by its `h3`. */
const USAGE_SETTINGS_ACCOUNT = 'section[class~="@container/usage-settings"] section[aria-labelledby]';

/**
 * bb 0.43's notice of a machine that is offline in the usage panel's tab
 * panel: a paragraph right in it (no provider), one text, or under a
 * provider's heading (`div.mt-2.5`), the machine's name and the sentence
 * as two texts (one text there is a provider's error). The translator
 * reads it with the machine the picker shows.
 */
export const USAGE_NOTICE_043_SELECTOR = ['', ' > div[class~="mt-2.5"]']
  .map((inside) => `[data-provider-usage-header] ~ [role="tabpanel"]${inside} > p`)
  .join(",");

/**
 * An account's note in the usage views (#219), where bb writes a message
 * as it comes, a provider's own among them, alone or with "Showing last
 * update." after it: in the usage panel the notes under an account's name
 * (the account's `section` in the tab panel, a `p` across the grid; not
 * the `truncate` one under the name; told without the panel's header,
 * which bb may render later), on Settings → Usage the note under an
 * account's heading and the account's state beside its windows (`T`: a
 * `p` right in the `div` after the heading, the windows' reset lines
 * deeper). Only an exact entry of the whole note reads it, never a
 * template ("On {name}" over "On this machine the quota endpoint is
 * offline.") nor the entry of its words without the last mark.
 */
export const USAGE_ACCOUNT_NOTE_SELECTOR = [
  '[role="tabpanel"] section[aria-label][class~="grid-cols-subgrid"] > p[class~="col-span-full"]:not([class~="truncate"])',
  `${USAGE_SETTINGS_ACCOUNT} h3 ~ p:not([class~="truncate"])`,
  `${USAGE_SETTINGS_ACCOUNT} h3 ~ div > p`,
].join(",");

/**
 * The names of a provider's account (#203), where bb 0.52's `provider-usage`
 * plugin shows them:
 *
 * - the usage panel: the account's name (`h3`, its `title` the same), which
 *   is the label a person gave the account (an Account Pooler account,
 *   "Personal", "Team"), else the account's e-mail, else the provider's
 *   name; and the e-mail under it when the name is a label (the account's
 *   only `p` with a `title`). bb's own texts there ("Loading usage…",
 *   "Usage unavailable.", a provider's sign-in hint) are `p`s without one;
 * - Settings → Usage: the provider's name (the card's `h3`), then the
 *   account's label or e-mail (the `p` right after it, the only one that
 *   truncates; bb's note of a failed refresh and its other texts follow
 *   without that class).
 *
 * A provider's name ("Claude Code", "Codex", a third-party provider's) is a
 * product's name, which every glossary keeps as written; no slot of these
 * holds a word of bb's. Part of `USER_CONTENT_SELECTOR`, next to the plan's
 * badge (`PROVIDER_PLAN_SELECTOR`, `USAGE_PANEL_PLAN_SELECTOR`).
 */
export const ACCOUNT_NAME_SELECTOR = [
  `${USAGE_PANEL_ACCOUNT_SELECTOR} > div:first-child > h3`,
  `${USAGE_PANEL_ACCOUNT_SELECTOR} > p[title]`,
  `${USAGE_SETTINGS_ACCOUNT} > div:first-child h3`,
  `${USAGE_SETTINGS_ACCOUNT} > div:first-child h3 + p[class~="truncate"]`,
].join(",");

/**
 * A commit's subject where the Git plugin of bb 0.52 shows it as a text of
 * its own (#210), so that a commit titled "Settings" or "Done" keeps its
 * subject: the thread's Info panel, section "Commits", a commit's tree row
 * (`Ri` → `ct`), whose leading icon is a plain dot, `span.size-[7px]` in
 * the icon's box (no other place of bb's uses that size); its button shows
 * the subject, its `title` the subject too. bb's actions beside it ("Open
 * diff", "Copy commit SHA") and its time are no part of it. Part of
 * `USER_CONTENT_SELECTOR`; the places that show a commit as its short sha
 * and its subject are `COMMIT_SELECTOR`.
 */
export const COMMIT_SUBJECT_SELECTOR = 'section[data-info-section] li:has(> span > span[class~="size-[7px]"]:only-child) > span > button:first-child';

/** The element of the Diff tab's picker that holds a choice: a commit's sha and subject, or bb's label alone. */
export const PICKER_COMMIT = 'span[class~="items-baseline"]';

/**
 * A commit's subject where the Git plugin of bb 0.52 shows it after the
 * commit's short sha (#210), in an element that holds the two and nothing
 * else of bb's:
 *
 * - the commit chip of the notice "Commit created" (`chunk-JDZ3KVBK` `ue`):
 *   a `span` with the `title` "<sha> · <subject>", holding the sha
 *   (`font-mono`), a dot and the subject (`truncate`), all three
 *   `whitespace-pre` (a timeline row's pieces are never `font-mono`);
 * - the Diff tab's picker of what to show (`chunk-KEU2GQH3` `Ca`): a commit
 *   on its button and as an item of its menu (with the `title` "<sha>
 *   <subject>"), the sha (`font-mono text-muted-foreground`, a pair of
 *   classes nothing else of bb's gives a span) and the subject
 *   (`truncate`) in a `span.items-baseline`. bb's own choices there ("All
 *   changes", "Uncommitted changes") come without a sha.
 *
 * The selector reaches the sha and the subject; the translator keeps them
 * only while the element's first child, the sha, reads a short sha
 * (`SHORT_SHA`), and then keeps the element's `title` too. Anything else in
 * the same shape is bb's. (The pieces themselves, not the element around
 * them: `:has()`, which telling the element apart would need, makes the
 * tests' selector engine many times slower over the whole list.) Part of
 * `USER_CONTENT_SELECTOR`.
 */
export const COMMIT_SELECTOR = [
  'span[title] > span[class~="font-mono"][class~="whitespace-pre"]:first-child:nth-last-child(3)',
  'span[title] > span[class~="font-mono"][class~="whitespace-pre"]:first-child + span[class~="whitespace-pre"] + span[class~="truncate"][class~="whitespace-pre"]:last-child',
  `${PICKER_COMMIT} > span[class~="font-mono"][class~="text-muted-foreground"]:first-child:nth-last-child(2)`,
  `${PICKER_COMMIT} > span[class~="font-mono"][class~="text-muted-foreground"]:first-child + span[class~="truncate"]:last-child`,
].join(",");

/**
 * A commit's short sha as git writes it (`%h`, lowercase hex): seven
 * characters by default, more in a large repository, as few as four with
 * `core.abbrev` (git's minimum), the whole sha with `core.abbrev=no`: 40
 * characters, 64 in a SHA-256 repository. The Diff tab's picker shows it as
 * git gives it; the chip cuts the full sha to seven.
 */
export const SHORT_SHA = /^[0-9a-f]{4,64}$/;

/** The text of a CSV preview's cell: bb's span, the only place of bb's with these classes. */
const CSV_TEXT = 'span[class~="block"][class~="max-w-full"][class~="truncate"]:only-child';

/**
 * A cell of a CSV file's preview (#211, bb 0.52 FilePreview `Me`): the text
 * of a body cell (`tr[data-index] > td`) and of a column's header
 * (`th[scope="col"]`), in a `span.block.max-w-full.truncate` (the only
 * place of bb's with that span); the cell's `title`, its value again, is
 * kept with it (translator.ts, `keptHint`). The file's content, not bb's
 * labels. bb's own words in the table stay out: the corner's "#", a row's
 * number (`th[scope="row"]`), and the header bb writes for a column the
 * file leaves unnamed, "Column 3", whose `title` is empty. Part of
 * `USER_CONTENT_SELECTOR`.
 */
export const CSV_CELL_SELECTOR = [
  `tr[data-index] > td[title] > ${CSV_TEXT}`,
  `thead > tr > th[scope="col"][title]:not([title=""]) > ${CSV_TEXT}`,
].join(",");

/** The GitHub plugin's root: its page, its panel, its portals. */
const GITHUB_PLUGIN = '[data-bb-plugin="github"]';
/** The dot before a state in the GitHub plugin (bb 0.52 `Te`, `El`): an empty round span, first in its element. */
const GITHUB_STATE_DOT = "span.rounded-full:first-child:empty";
/**
 * A pull request's state badge (bb 0.52 `El` in a pull request's header,
 * `pl` in the list of pull requests): bb's Badge (`div.rounded-md`) with the
 * dot and the lowercase word ("open", "draft", "merged", "closed"). A
 * label's badge has no dot, and the search suggestions write the same word
 * in a span of its own after the dot, in a button.
 */
export const GITHUB_PR_STATE_SELECTOR = `${GITHUB_PLUGIN} div.rounded-md:has(> ${GITHUB_STATE_DOT})`;

/**
 * The values of the GitHub plugin's search suggestions under its filter
 * (bb 0.52 `fl`): a qualifier ("is:", "assignee:"), a state ("open",
 * "closed", "merged"), a person ("@me", a login), a label, a repository,
 * each what the query gets as typed (#221). The span's classes `min-w-0
 * truncate font-medium` are the plugin's only ones; the hint beside it
 * ("state — open, closed, merged") is bb's label. Part of
 * `USER_CONTENT_SELECTOR`, so no entry translates a value, the user's
 * included.
 */
export const GITHUB_SUGGESTION_SELECTOR = `${GITHUB_PLUGIN} button > span[class~="min-w-0"][class~="truncate"][class~="font-medium"]`;

/**
 * Every image of the GitHub plugin: a person's avatar (bb 0.52 `ce`, the
 * login as its `alt` and `title`; in a search suggestion of `assignee:` or
 * `author:`, in Activity, in Reviewers, in a list's row) and an image of a
 * body's Markdown (its author's `alt`). The plugin draws no image of bb's
 * own. Part of `USER_CONTENT_SELECTOR`: a login named like a key keeps its
 * hint.
 */
export const GITHUB_IMAGE_SELECTOR = `${GITHUB_PLUGIN} img`;

/** A person's avatar in the GitHub plugin (bb 0.52 `ce`), round. */
const GITHUB_AVATAR = "img.rounded-full";

/**
 * What the GitHub plugin shows of GitHub as GitHub has it (#257, bb 0.52
 * builtin-plugins/github/dist/app.js): the words people wrote there, each
 * of which may read like a label of bb's ("Settings", "Done") or like one
 * of its templates ("#12 closed"). Part of `USER_CONTENT_SELECTOR`, with
 * the suggestions' values and the images above. Each place is an element
 * that holds the words and nothing of bb's:
 *
 * - an issue's or a pull request's title: in the list (`hl`, the row's only
 *   `line-clamp-3` span), heading its page (`yl`, `ms`: the `h2` that holds
 *   the title, a space and the number in a span; bb's "New issue" heading
 *   has no `min-w-0`), and in the pull request picker of a thread's
 *   "GitHub PR" tab (`Vl` of `Fl`);
 * - a check's name in a pull request's checks (`Nl`) and a changed file's
 *   path (`_l`, a span or bb's file link): with the picker's titles, the
 *   plugin's `min-w-0 flex-1 truncate` elements, no other;
 * - a label (`Qt`): bb's Badge (`div.rounded-md`) with the plugin's
 *   `font-normal`, in the labels' `gap-1` span, in a row of the list, in a
 *   pull request's header and in the aside of an issue's or a pull
 *   request's page; the agent's badge beside them ("⚡ agent", `Yt`) is
 *   bold. And a label in the menu that edits an issue's labels (`wl`), the
 *   item's `min-w-0 truncate` span;
 * - a person's login after their avatar: an issue's or a pull request's
 *   author and a comment's or a review's (`span.font-medium`, the review's
 *   state after it is bb's, `github-review-state`), an assignee or a
 *   reviewer in the aside (`p > img + span.truncate`); the logins a row's
 *   assignees list in their `title` (`gl`, the avatars' `-space-x-1.5`
 *   span). The menu of assignable users holds bb's " (you)" after the
 *   viewer's login, so its login is a text, `GITHUB_LOGIN_TEXT_SELECTOR`;
 * - a pull request's branches ("main ← feature", the header's `font-mono`
 *   span) and the path of a review's thread with its line (`Il`, the
 *   spans of a `p.font-mono`);
 * - a repository ("owner/name"): the crumb above an issue's or a pull
 *   request's title ("owner/name · #12", the first span of the crumbs'
 *   `gap-1 text-xs` row, `yl`, `ms`) and the repository beside a pull
 *   request in the picker (`Vl`, the span shown from the picker's 32rem).
 *   In the plugin's selects of a repository (`Hl`, `$l`) the repository
 *   is an option's text beside bb's own ("All repositories"), so it is
 *   told by its form, `GITHUB_REPO_TEXT_SELECTOR`.
 *
 * A body or a comment is bb's Markdown, a message already
 * (`PROTECTED_SELECTOR`).
 */
export const GITHUB_CONTENT_SELECTOR = [
  `${GITHUB_PLUGIN} span[class~="line-clamp-3"]`,
  `${GITHUB_PLUGIN} h2[class~="min-w-0"]`,
  `${GITHUB_PLUGIN} [class~="min-w-0"][class~="flex-1"][class~="truncate"]`,
  `${GITHUB_PLUGIN} span[class~="gap-1"] > div[class~="rounded-md"][class~="font-normal"]`,
  `${GITHUB_PLUGIN} [role="menuitemcheckbox"] > span[class~="min-w-0"][class~="truncate"]`,
  `${GITHUB_PLUGIN} ${GITHUB_AVATAR} + span[class~="font-medium"]`,
  `${GITHUB_PLUGIN} p > ${GITHUB_AVATAR} + span[class~="truncate"]`,
  `${GITHUB_PLUGIN} span[class~="-space-x-1.5"]`,
  `${GITHUB_PLUGIN} div[class~="flex-wrap"] > span[class~="font-mono"]`,
  `${GITHUB_PLUGIN} p[class~="font-mono"] > span`,
  `${GITHUB_PLUGIN} div[class~="gap-1"][class~="text-xs"] > span:not([class~="flex-1"])`,
  `${GITHUB_PLUGIN} span[class~="@min-[32rem]/github-picker:block"]`,
].join(",");

/**
 * The text of an option, or of the trigger that shows the chosen one, in
 * the GitHub plugin's selects (bb's Select: an option's span, the
 * trigger's value span): the repository selects of the pull request picker
 * (`Hl`: "This project (<n> repos)", each repository, "All repositories")
 * and of a new issue (`$l`), and the select of an issue's state. A text
 * there that reads a repository's full name (`GITHUB_REPOSITORY`, the
 * slash GitHub puts between owner and name) is a name (translator.ts
 * `sentenceOf`); bb's own choices have no slash and stay labels.
 */
export const GITHUB_REPO_TEXT_SELECTOR = `${GITHUB_PLUGIN} [role="option"] span,${GITHUB_PLUGIN} [role="combobox"] span`;

/**
 * A repository's full name, an owner, a slash and a name, as the GitHub
 * plugin's server takes one (bb 0.52 `isRepoName`, also for the setting
 * `extraRepos`).
 */
export const GITHUB_REPOSITORY = /^[\w.-]+\/[\w.-]+$/;

/**
 * The time in the column "Updated" of the GitHub plugin's list of issues and
 * pull requests (#254, bb 0.52 `hl`, `J.updated`): a span 56 px wide
 * (`w-14 text-right`) in a row's span of columns; the header's "Updated" is
 * the same column's span right in the header row (a `div`). Its time takes
 * the language's short form, where it has one (github-list-time.ts).
 */
export const GITHUB_LIST_TIME_SELECTOR = `${GITHUB_PLUGIN} span > span[class~="w-14"][class~="text-right"]`;

/**
 * A login in the GitHub plugin's menu of assignable users (bb 0.52 `Cl`,
 * "Edit" beside an issue's "Assignees"): the item's span after the avatar
 * holds the login as its first text, and bb's " (you)" as a second one after
 * the viewer's (`[login, " (you)"]`). The first text is a name (translator.ts
 * `sentenceOf`, like `MACHINE_NAME_TEXT_SELECTOR`), the second bb's label.
 */
export const GITHUB_LOGIN_TEXT_SELECTOR = `${GITHUB_PLUGIN} [role="menuitemcheckbox"] ${GITHUB_AVATAR} + span[class~="truncate"]`;

/**
 * An account's label in its row of the Account Pooler (Settings → Plugins
 * → Account Pooler, bb 0.52's `account-pool`): the handle that reorders the
 * account, then its button, the label first in it.
 */
export const ACCOUNT_LABEL_SELECTOR =
  '[data-bb-plugin="account-pool"] div:has(> button[aria-roledescription="sortable"]:first-child) > div:last-child > button:first-child > div:first-child > div:first-child > span:first-child';

/**
 * A dialog of the Account Pooler (#209, bb 0.52's `account-pool`, the
 * plugin's dialog shell `kn`): Radix's dialog on a desktop, bb's drawer on a
 * phone, each with the plugin's root marker; its title is the `h2` that
 * labels it (`aria-labelledby`). Every dialog of the plugin has that shell:
 * an account's details, titled with the account's label alone; "Remove
 * <label>?"; "Sign in again to <label>"; and bb's own titles ("Sign in to
 * Claude", "Set priority"). The translator tells them apart
 * (`accountDialogTitle`).
 */
export const ACCOUNT_DIALOG_SELECTOR = '[role="dialog"][data-bb-plugin="account-pool"]';

/**
 * The first line of an account's row in the Account Pooler: the label
 * (`ACCOUNT_LABEL_SELECTOR`), the account's email where it differs from
 * the label, then bb's badges (`Mo`, `vl`: `span.rounded-sm`): the plan,
 * "Active", "Extra usage available".
 */
const ACCOUNT_ROW_HEAD =
  '[data-bb-plugin="account-pool"] div:has(> button[aria-roledescription="sortable"]:first-child) > div:last-child > button:first-child > div:first-child > div:first-child';

/**
 * An account's plan in the Account Pooler (bb 0.52 `account-pool`, `bl`):
 * the first badge after the label (and the email) in the account's row,
 * and the first badge of an account's details dialog (the plan, "Active",
 * the state). It is "Ultra", "Max" or the provider's subscription type
 * with a capital ("Pro", "Team"), a name like `PROVIDER_PLAN_SELECTOR`
 * (#307); without one it is bb's "API key" or "OAuth"
 * (`ACCOUNT_PLAN_FALLBACKS`), which stays a label. Part of
 * `USER_CONTENT_SELECTOR`.
 */
const ACCOUNT_PLAN_PLACES: readonly string[] = [
  `${ACCOUNT_ROW_HEAD} > span:first-child + span.rounded-sm`,
  `${ACCOUNT_ROW_HEAD} > span:first-child + span:not(.rounded-sm) + span.rounded-sm`,
  `${ACCOUNT_DIALOG_SELECTOR} div.flex.items-center.gap-2 > span.rounded-sm:first-child`,
];
export const ACCOUNT_PLAN_SELECTOR = ACCOUNT_PLAN_PLACES.join(",");

/** What bb writes as an account's plan where the provider names none (`bl`): its own labels. */
export const ACCOUNT_PLAN_FALLBACKS: readonly string[] = ["API key", "OAuth"];

/**
 * The Account Pooler's badge "Active" (bb 0.52 `account-pool`, `vl`) on an
 * account selected for new conversations (one per provider, or several
 * where the pool spreads them), one badge per account, right after the
 * plan's badge (`ACCOUNT_PLAN_SELECTOR`) in the account's row
 * and in its details dialog, filled where the plan's badge is outlined
 * (`bg-foreground`). A context entry's `markup` "account-active" (#315):
 * bb's general "Active" names several things in its lists and filters.
 */
export const ACCOUNT_ACTIVE_SELECTOR = ACCOUNT_PLAN_PLACES.map((plan) => `${plan} + span.rounded-sm[class~="bg-foreground"]`).join(",");

/**
 * The shapes a context entry's `markup` condition names (context.ts,
 * `CONTEXT_MARKUPS`), as the element that holds the label's text (bb 0.52's
 * GitHub plugin, #221). The search suggestions of the same plugin ("open",
 * "closed", "merged" after the dot, the values of `is:` and `state:` that
 * are inserted into the query) are none of them: their button opens no
 * menu.
 */
export const CONTEXT_MARKUP_SELECTORS: Readonly<Record<string, string>> = {
  "github-pr-state": GITHUB_PR_STATE_SELECTOR,
  // An issue's state in the list (`bl`): the trigger of the menu that
  // changes it, the dot, the word in a span, a chevron.
  "github-issue-state": `${GITHUB_PLUGIN} button[aria-haspopup="menu"] > ${GITHUB_STATE_DOT} + span`,
  // The review decision (`Pl`): bb's Badge right after the state's badge in
  // a pull request's header, "approved" alone ("changes requested" and
  // "review required" there have exact keys).
  "github-review-decision": `${GITHUB_PR_STATE_SELECTOR} + div.rounded-md`,
  // A review's state (`ds`) after the reviewer: in the activity, the
  // second `font-medium` span after the avatar (the login is the first);
  // in the list of reviewers, the span after the login, pushed right.
  "github-review-state": [
    `${GITHUB_PLUGIN} p > img.rounded-full:first-child + span.font-medium + span.font-medium`,
    `${GITHUB_PLUGIN} p > img.rounded-full:first-child + span.truncate + span.ml-auto:last-child`,
  ].join(","),
  // A choice of an issue's state (#235), the dot and the capitalized word as
  // a text node beside it: an item of the menu of the list's state button
  // (`bl`, `$e` > `ee`: Radix's item, or a button in the compact layout's
  // drawer, `role="menuitem"` both), and an option of the select on an
  // issue's page (`ye`), the dot and the word in a span of the plugin's,
  // which the select's trigger shows too. A search suggestion has the dot
  // in a plain button, its word in a span of its own.
  "github-issue-state-choice": [
    `${GITHUB_PLUGIN} [role="menuitem"]:has(> ${GITHUB_STATE_DOT})`,
    `${GITHUB_PLUGIN} span[class~="items-center"][class~="gap-2"]:has(> ${GITHUB_STATE_DOT})`,
  ].join(","),
  // The hint beside a search suggestion's value (`fl`, the qualifiers'
  // hints of `Gs`, #235): the span right after the value's
  // (`GITHUB_SUGGESTION_SELECTOR`), pushed right. A label or a title that
  // reads "opened by" or "in repository" is none.
  "github-suggestion-hint": `${GITHUB_SUGGESTION_SELECTOR} + span[class~="ml-auto"][class~="shrink-0"]`,
  // A column header of the list (`hl`, #240): a span of the uppercase
  // header row ("ID", "Title", "Assignee", "Status", "Updated"), each as
  // wide as its column. The headings of an issue's page (`Pe`) are `h3`.
  "github-list-header": `${GITHUB_PLUGIN} div[class~="uppercase"][class~="tracking-wider"] > span`,
  // The status after a single row of an agent's work that failed or was
  // interrupted (#271, thread-detail `yL`, case `status`): the row's
  // decoration, a span right in the row's title, holds the duration (if
  // any) and then bb's word in a span of its own (`mL`), the decoration's
  // last. A work summary's status ("1 error") is the same span, with
  // counts its templates read.
  "timeline-row-status": TIMELINE_ROW_STATUS_SELECTOR,
  // A thread's relation badge in the composer's mention menu (#302, composer
  // `lO`): "parent", which a timeline row writes too (its fallback for a
  // change that names no parent, read by rows.json there).
  "mention-relation": MENTION_RELATION_SELECTOR,
  // The Account Pooler's badge "Active" of an account in use (#315,
  // account-pool `vl`), right after the plan's badge in the account's row
  // and in its details dialog.
  "account-active": ACCOUNT_ACTIVE_SELECTOR,
  // The line under a run's name in the workflows plugin's panel of a run
  // (#366, workflows `Or`): its first span holds the count of agents and
  // " · " (read by rows.json), the time, a space and "elapsed" or "total",
  // as text nodes of its own; the run's id follows in a span of its own.
  "workflow-run-time": '[data-detail-scroll-area="workflow-panel"] > div[class~="mt-2"][class~="tabular-nums"] > span:first-child',
  // bb's "From" before a queued message's sender in its row (#389,
  // QueuedMessagesList `Ut`): the first span of the sender's line, then the
  // sending thread's mention or bb's "Agent".
  "queued-sender": '[data-queued-message-row] [data-queued-message-sender] > span[class~="shrink-0"]:first-child',
};

/**
 * Names a person gives in bb's built-in plugins, where the name hints of
 * #195 read them (translator.ts `namePlace`), in bb 0.52's markup: an
 * account's label in its Account Pooler row (the handle that reorders it,
 * then its button, the label first in it), an MCP connection's name in its
 * row (one button, the name above the address), an automation's name in
 * its row (the row's button), and the heading of an automation's or a
 * skill's page: each of the two plugins renders an `h1` in one place only,
 * its resource page's header, whose title is the automation's or the
 * skill's name (the badge after it, "BB Official", is a span), and the
 * title of a skill's card in the skills registry, and a skill's name in its
 * row of the library. Each is a
 * key-like word as often as any name ("Settings"). Part of
 * `USER_CONTENT_SELECTOR`.
 */
export const PLUGIN_RESOURCE_NAME_SELECTOR = [
  ACCOUNT_LABEL_SELECTOR,
  '[data-bb-plugin="bb--mcp-gateway"] li > button:only-child > span:nth-child(2) > span:first-child',
  '[data-bb-plugin="automations"] [data-resource-row] > span:nth-child(2) > button:first-child > span > span:first-child',
  '[data-bb-plugin="automations"] h1.truncate:first-child',
  '[data-bb-plugin="bb--skills"] h1.truncate:first-child',
  // The path on a skill's page, its button's and its link's text (#245):
  // a path may read like a label or end in another template's words.
  '[data-bb-plugin="bb--skills"] button > span.truncate.font-mono:first-child',
  '[data-bb-plugin="bb--skills"] a[target="_blank"] > span.truncate.font-mono:first-child',
  // A skill's row in the library (My skills): its name, before the badge
  // whose hint names it (#245).
  '[data-bb-plugin="bb--skills"] [data-resource-row] > span:nth-child(2) > button:first-child > span > span:first-child',
  // A skill's card in the registry (the skills plugin's resource card): the
  // empty button over it, then the title, the skill's name (#208).
  '[data-bb-plugin="bb--skills"] div.group > button:first-child:empty + span.pointer-events-none > span.truncate:first-child',
].join(",");

/**
 * A thread's title in the Storage & retention plugin's panel (bb 0.52
 * `bb--storage-retention`, #273 tier 2 part 1), where the plugin writes it
 * without bb's ThreadTitle: a thread's button in the list of the threads
 * that use the most storage and in the BB development storage list (`ta`:
 * the title, its `title` hint the title again, then the plugin's badges
 * "pinned", "archived", …), the thread a worktree's row links to (the
 * row's only button that underlines on hover: the title and " (archived)"),
 * a BB development instance's folder where no thread is linked to it (`nl`
 * with `Zi`: the folder's name or the thread id in it, a `p` of its own)
 * and a row of cold storage (`STORAGE_COLD_TITLE_SELECTOR`). A title reads
 * like a count as often as like a label ("30 days", "2 weeks", "Active
 * threads"). Part of `USER_CONTENT_SELECTOR`.
 */
export const STORAGE_THREAD_TITLE_SELECTOR = [
  '[data-bb-plugin="bb--storage-retention"] button.group.break-words[title]',
  '[data-bb-plugin="bb--storage-retention"] p > button[class="hover:text-foreground hover:underline"]',
  '[data-bb-plugin="bb--storage-retention"] p[class="truncate text-sm"]',
  // STORAGE_COLD_TITLE_SELECTOR
  '[data-bb-plugin="bb--storage-retention"] span.block.truncate.text-sm',
].join(",");

/**
 * Titles and names a person or an agent wrote that the Tasks and GitHub PR
 * Status apps show beside bb's counts (bb 0.52, #273 tier 2 part 2): a
 * task's title in a row of the task list (`[data-task-key]`, the row's
 * span that spans two columns) and on a board card (its `line-clamp-2`
 * line); a label's name on a board card (its chips in the card's last
 * line), in a row of the list (`PB`: a `max-w-32` chip, the name in its
 * `truncate` span; the "+2" after them holds the hidden names in its
 * `title`) and on the label button of the new task dialog where one label
 * is chosen (one colour dot before the name; with more, the dots and bb's
 * "3 labels"); and a pull request's title in GitHub PR Status's list
 * (`Pe`, `[data-pull-request-line]`, the line's truncated span) and in its
 * badge's tooltip (`Gs`: "#12 <title>" in a `truncate` line, the states
 * and the checks' counts in the line after it). A title reads like a count
 * as often as like a label ("3 agents", "2 running", "2 failing"). Part of
 * `USER_CONTENT_SELECTOR`.
 */
export const TASK_TITLE_SELECTOR = [
  '[data-task-key] > span[class~="col-span-2"]',
  '[data-task-key] > div[class~="line-clamp-2"]',
  '[data-task-key] > div[class~="flex-wrap"] > span[class~="rounded-md"]',
  '[data-task-key] span[class~="max-w-32"] > span[class~="truncate"]',
  '[data-task-key] span[class~="tabular-nums"][title]',
  'button:has(> span[class~="gap-0.5"] > span[class~="size-2"][class~="rounded-full"]:only-child)',
  '[data-pull-request-line] > span[class~="truncate"]',
  'div[class~="truncate"]:has(+ div[class~="text-primary-foreground/75"])',
].join(",");

/**
 * A thread's title in a row of cold storage (`Ui`: the row's one
 * `span.block.truncate`), the one place of `STORAGE_THREAD_TITLE_SELECTOR`
 * where the plugin writes bb's "Untitled thread" for a thread without a
 * title (`C.title ?? "Untitled thread"`): that is a label there
 * (`STORAGE_TITLE_FALLBACKS`). The other places get the title as it is, so
 * a thread titled "Untitled thread" keeps it there.
 */
export const STORAGE_COLD_TITLE_SELECTOR = '[data-bb-plugin="bb--storage-retention"] span.block.truncate.text-sm';

/** What the cold storage list writes for a thread without a title (`STORAGE_COLD_TITLE_SELECTOR`): bb's label. */
export const STORAGE_TITLE_FALLBACKS: readonly string[] = ["Untitled thread"];

/**
 * An account's title in bb harness's list of signed-in accounts (Settings →
 * Plugins → bb harness, bb 0.52 `bb--harness`, #330): with several
 * accounts of one provider, each account's row (bb's settings row `Ae`,
 * from `Pr`) is titled with the account's label as the person wrote it
 * (or the email), followed by its meta, the provider's name and "Default".
 * Only a title with meta is the account's: the rows without meta are titled
 * with the provider's name (one account, or a provider not signed in to)
 * or bb's "New <provider> account". bb's fallback label of an account
 * without one ("Account 2", bb-harness server `fl`) is kept as written
 * too, like a label a person gives. Part of `USER_CONTENT_SELECTOR`.
 */
export const HARNESS_ACCOUNT_TITLE_SELECTOR =
  '[data-bb-plugin="bb--harness"] [role="listitem"] > div:first-child > div.break-words > span:first-child:has(+ span.text-xs)';

/**
 * A person's queued message where bb shows it outside the row's protected
 * text (#353), bb 0.52:
 *
 * - The cell of a queued message's row (QueuedMessagesList `Nt`), its
 *   `title` the message as typed. Not the cell of a system notice in the
 *   queue (`Mt`, `data-queued-message-system-notice`): its `title` is the
 *   notice's text, bb's words around a thread's title, a path or a tool's
 *   name ("<title> finished", "Continued in <path>"), read as the row
 *   reads its text (#389, translator.ts `queuedText`, queued-status.ts
 *   `queuedNotice`). A retry's cell has no `title` of its own: bb's "Retry
 *   failed turn from …" in the `title` of its span stays a label, and so
 *   do the hints of the row's buttons.
 * - The queue while its list loads (thread-detail `eQ`): bb's card with
 *   its header, then a busy list, one row per message, its text the message
 *   (or bb's retry sentence, kept English there while it loads).
 *
 * Part of `USER_CONTENT_SELECTOR`.
 */
export const QUEUED_MESSAGE_SELECTOR = [
  '[data-queued-message-row] div[title][class~="overflow-hidden"][class~="text-foreground"]:not([data-queued-message-system-notice])',
  'section > header + div[aria-busy="true"][class~="overflow-hidden"] > div[class~="px-3.5"] > span.truncate:only-child',
].join(",");

/**
 * Every protected area but a queued message's row (`QUEUED_ROW` of
 * queued-status.ts): what protects bb's status in a row too (`queuedArea`,
 * #352).
 */
export const PROTECTED_BESIDES_QUEUED_ROW = PROTECTED_AREAS.filter((area) => area !== "[data-queued-message-row]").join(",");

/** The background work's card (thread-detail `cZ`): its toggle and its list, by bb's ids. */
const BACKGROUND_CARD_TOGGLE = "#thread-background-commands-card-toggle";
const BACKGROUND_CARD_BODY = "#thread-background-commands-card-body";

/**
 * What an agent or a script wrote in the background work's card above the
 * composer (#353), bb 0.52 thread-detail: a background task's description
 * (the agent's words for it: "Running tests", "Waiting for PostgreSQL to be
 * ready"), with its `title`, in the card's single row (`rZ`, after bb's
 * "Running background command:", the only row of bb's with that layout),
 * beside the count in the card's toggle (`cZ`) and in each row of the
 * expanded list; and below a script's row (`$X`) the call it waits for and
 * the last notice it sent, after bb's "Waiting for" and "Said". bb's words
 * around them stay labels: the leads, the card's title and count, "Stop",
 * "Nothing printed yet", the model's "Model: <id>". The script's output is
 * a `pre`. Part of `USER_CONTENT_SELECTOR`.
 */
export const BACKGROUND_TASK_SELECTOR = [
  'div[class~="min-h-8"][class~="cursor-default"] > span[class~="flex-1"] > span[class~="truncate"][title]',
  `${BACKGROUND_CARD_TOGGLE} span[title]`,
  `${BACKGROUND_CARD_BODY} span[class~="flex-1"][title]`,
  `${BACKGROUND_CARD_BODY} div[class~="ml-5"] > div > span:last-child:not(:first-child)`,
].join(",");

/**
 * A person's or an agent's words in a thread's screen outside the messages
 * (#353), bb 0.52, each in bb's markup of that one place:
 *
 * - The thread's outline (ThreadOutline, `[data-thread-toc]`): each
 *   message's preview, and the title of the thread that sent a message
 *   (its `title` "Thread: <title>" is read with the title whole,
 *   translator.ts `hintName`).
 * - The agent's to-do list (thread-detail `PX`, the card's body by bb's
 *   id) and the steps of its plan (`QV`, `data-plan-step-status`), with
 *   their `title`, and the plan's explanation above its steps (`ZV`).
 * - The prompt of Plan mode in its card (`LX`, with its `title`; bb's "No
 *   prompt text." without one has an empty `title`).
 * - An answered question's history (`uV`, `dV`): each question as the
 *   agent asked it and the answer, the options picked and the text typed;
 *   bb's "No answer" stays a label.
 *
 * Part of `USER_CONTENT_SELECTOR`.
 */
export const THREAD_WORDS_SELECTOR = [
  '[data-thread-toc] li span[class~="line-clamp-2"]',
  '[data-thread-toc] li span[title] > span[class~="truncate"]',
  "#thread-todo-card-body li > span[title]",
  "li[data-plan-step-status] > span[title]",
  'div:has(> ul[data-testid="plan-steps-body"]) > p',
  'section[role="region"] div[class~="pb-2.5"] > p[class~="whitespace-pre-wrap"][title]:not([title=""])',
  'div[class~="space-y-3"][class~="leading-snug"] > div > div:first-child',
  'div[class~="space-y-3"][class~="leading-snug"] > div > div[class~="text-foreground"]',
].join(",");

/**
 * The toggle of a workflow's card above the composer (bb 0.52 thread-detail
 * `BX`, `VX`; the workflows plugin's banner `Pr`, `kr`): bb's `Workflow`
 * icon first, then the workflow's name, the count of its agents and its
 * time (`zX`, `Mt`). Its `aria-label` is "Workflow: <name>" (one card) or
 * "<n> workflows running. Show all" (the stack).
 */
export const WORKFLOW_TOGGLE_SELECTOR = [
  'button:has(> span [data-icon="Workflow"])',
  'button:has(> span[data-icon="Workflow"])',
  'button:has(> svg[data-icon="Workflow"])',
].join(",");

/**
 * The select button of the workflows plugin's tab of a run in a thread's
 * panel (bb 0.52 thread-and-compose `Ch`, a `plugin-panel` tab titled with
 * the run's name), told by the tab's icon: the plugin's `Workflow` (bb's
 * `svg`, or a `span` of an icon a theme replaces) at a panel tab's size
 * (`max-md:pointer-coarse:size-5`). The plugin's own page in a tab
 * (`plugin-detail`, "Workflows") has the same icon at `size-3.5` only, and
 * its label is bb's. In the compact strip the button's `aria-label` is
 * the label too (translator.ts `keptHint`).
 */
export const WORKFLOW_TAB_BUTTON_SELECTOR = ["svg", "span"]
  .map((icon) => `[data-tab-pill] > button:has(> span > ${icon}[data-icon="Workflow"][class~="max-md:pointer-coarse:size-5"])`)
  .join(",");

/** The label in that button, with its `title` (`sr-only` in the compact strip's icon-only tabs). */
const WORKFLOW_TAB_SELECTOR = WORKFLOW_TAB_BUTTON_SELECTOR.split(",")
  .map((button) => `${button} > span:is([class~="truncate"], [class~="sr-only"])`)
  .join(",");

/**
 * A workflow's name and description where bb shows them outside a message
 * (#359), bb 0.52, as the agent or a person gave them:
 *
 * - The name (or, without one, the description) in the toggle of its card
 *   above the composer (`WORKFLOW_TOGGLE_SELECTOR`), with its `title`;
 *   bb's "2/5 agents" and the time beside it stay labels.
 * - The workflows plugin's panel of a run (`Or`, `[data-detail-scroll-area=
 *   "workflow-panel"]`): the name in its heading and the description below
 *   it; bb's "Phases", "Run details", "Agent calls", "Stop workflow" stay
 *   labels. And the panel's tab, which the plugin titles with the run's
 *   name (`WORKFLOW_TAB_SELECTOR`): its label and `title`, and the
 *   compact strip's `aria-label` of its button;
 *   bb's "Workflow run", the plugin's title of a tab without the run's
 *   name, is a label there (translator.ts `namedByBb`).
 *
 * The hints that hold the name ("Workflow: <name>", "Collapse workflow
 * <name>", "Workflow controls: <name>", "Open workflow <name> in side
 * panel") keep it whole (translator.ts `hintName`). A workflow's card in a
 * message (`::workflow-preview`) is a message's. Part of
 * `USER_CONTENT_SELECTOR`.
 */
export const WORKFLOW_NAME_SELECTOR = [
  ...WORKFLOW_TOGGLE_SELECTOR.split(",").map((toggle) => `${toggle} > span[class~="flex-1"] > span[title]:first-child`),
  '[data-detail-scroll-area="workflow-panel"] > div:first-child > div[class~="flex-1"] > h2',
  '[data-detail-scroll-area="workflow-panel"] > div:first-child > div[class~="flex-1"] > p',
  WORKFLOW_TAB_SELECTOR,
].join(",");

/**
 * The column of a workflow's progress (#364, bb 0.52 thread-detail `HV`,
 * the workflows plugin's copy `se`): a group per phase with its agents
 * (`IV`, `LV`; the plugin's `sr`, `ir`), one for the agents of no phase,
 * then the run's error. Its classes tell it from what else bb puts in its
 * scroll areas (a subagent's details are `gap-3`): `gap-1.5` where the
 * phases fold, `gap-1 py-1` where they do not.
 *
 * - thread-detail's `qV` puts it in the content wrapper of `aV`'s scroll
 *   area: the card above the composer (`BX`, `base`, phases that fold) and a
 *   timeline row's details (`delegation`, phases that do not);
 * - the plugin puts it straight into a scroll area of its own: its card
 *   above the composer (`_r`) and in a message (`Er`, a message's anyway),
 *   both `base`, and its panel of a run (`Or`, under "Phases").
 */
const BB_WORKFLOW_PROGRESS = [
  '[data-detail-scroll-area="base"] > div > div[class~="flex-col"][class~="gap-1.5"]',
  '[data-detail-scroll-area="delegation"] > div > div[class~="flex-col"][class~="gap-1"][class~="py-1"]',
];
const PLUGIN_WORKFLOW_PROGRESS = [
  '[data-detail-scroll-area="base"] > div[class~="flex-col"][class~="gap-1.5"]',
  '[data-detail-scroll-area="workflow-panel"] > div[class~="-mx-2"] > div[class~="flex-col"][class~="gap-1.5"]',
];

/**
 * A phase's title, from its group: right in a phase without agents that
 * folds (`LV`'s row), or in the phase's header, a button where the phase
 * folds and has agents, a `div` where phases do not fold (`IV`). An
 * agent's label is `truncate`, a phase's title never.
 */
const PHASE_TITLE_TAILS = [' > span[class~="font-medium"]', ' > :is(button, div) > span[class~="font-medium"]:not([class~="truncate"])'];

/** `PHASE_TITLE_TAILS` from a group itself. */
export const PHASE_TITLE_IN_GROUP = PHASE_TITLE_TAILS.map((tail) => `:scope${tail}`).join(",");

/**
 * The workflows plugin's title of the phase it gathers a run's calls of no
 * phase in (`de`): its own words, added only for such calls, so always a
 * phase with agents, and always its last. A phase a workflow's author
 * named so reads the same; only a last one with agents is the plugin's
 * (translator.ts `workflowPhaseByBb`).
 */
export const WORKFLOW_UNPHASED_TITLE = "Other work";

/** A group of the plugin's progress (`PLUGIN_WORKFLOW_PROGRESS`): a phase, or the agents of none. */
export const PLUGIN_WORKFLOW_GROUP = PLUGIN_WORKFLOW_PROGRESS.map((root) => `${root} > div`).join(",");

/**
 * The title of a phase with agents in the plugin's progress: in the header
 * button of a phase that folds (the plugin's phases always do, `ir`).
 */
export const PLUGIN_AGENTS_PHASE_TITLE_SELECTOR = PLUGIN_WORKFLOW_PROGRESS.map(
  (root) => `${root} > div > button[aria-expanded] > span[class~="font-medium"]:not([class~="truncate"])`,
).join(",");

/**
 * The words of a workflow's author and of its agents in the workflow's
 * progress (#364), bb 0.52, as they gave them: a phase's title
 * (`PHASE_TITLE_TAILS`), an agent's label with its `title` and, for a
 * failed agent, its error after bb's "— " (both `truncate`, in the agent's
 * row `OV`, the plugin's `bt`: a group's own row, or one in a phase that
 * folds, unfolded), and the run's error below the groups. bb's words there
 * stay labels: a phase's count ("2/5", "not started"), an agent's time and
 * its line of metadata, and the plugin's own "Other work"
 * (`WORKFLOW_UNPHASED_TITLE`, translator.ts `namedByBb`).
 *
 * And the run's summary (or its error) where bb has no progress of it to
 * show (`qV`'s `div.px-2.py-1`): in the body of the workflow's card above
 * the composer (`BX`, beside its toggle with bb's `Workflow` icon, in its
 * region) and in a timeline row's details (`aH`, after the presentation's
 * detail). Part of `USER_CONTENT_SELECTOR`.
 */
export const WORKFLOW_PROGRESS_WORDS_SELECTOR = [
  ...[...BB_WORKFLOW_PROGRESS, ...PLUGIN_WORKFLOW_PROGRESS].flatMap((root) => [
    ...PHASE_TITLE_TAILS.slice(0, 1).map((tail) => `${root} > div${tail}`),
    `${root} > div > :is(button, div) > span:is([class~="font-medium"], [class~="truncate"])`,
    `${root} > div > div[class~="mt-1"] > :is(button, div) > span[class~="truncate"]`,
    `${root} > div[class~="text-destructive/80"]`,
  ]),
  'section:has(> button > span [data-icon="Workflow"], > button > span[data-icon="Workflow"], > button > svg[data-icon="Workflow"]) > ' +
    'section[role="region"] > div > div[class~="px-2"][class~="py-1"][class~="text-muted-foreground"]',
  '[data-timeline-row-id] div[class~="space-y-2"] > div[class~="px-2"][class~="py-1"][class~="text-muted-foreground"]',
].join(",");

/** What bb writes for a Codex goal without an objective (`GOAL_OBJECTIVE_SELECTOR`): bb's label. */
export const GOAL_OBJECTIVE_FALLBACK = "No goal objective.";

/**
 * Codex's goal above the composer (#359, bb 0.52 provider-codex `Gi` in
 * plugin-frontend's card `n6`): the goal's objective as it was written,
 * first in the card's body, or bb's "No goal objective."
 * (`GOAL_OBJECTIVE_FALLBACK`, a label there). bb's "Goal", the goal's
 * status, the dismiss button and the time and tokens it used stay labels.
 * Plan mode's prompt has the same markup with a `title`
 * (`THREAD_WORDS_SELECTOR`). Part of `USER_CONTENT_SELECTOR`.
 */
export const GOAL_OBJECTIVE_SELECTOR =
  'section[role="region"] div[class~="space-y-2"][class~="pb-2.5"] > p[class~="whitespace-pre-wrap"]:first-child:not([title])';

/**
 * The plugins whose request is an agent's question (#359), by bb's
 * `data-request-kind` ("<plugin>/<renderer>") on its `plugin-request-banner`:
 * ask-user-question's, Codex's question, a Pi extension's request.
 */
const QUESTION_REQUESTS = ["ask-user-question/ask-user-question", "provider-codex/async-question", "provider-pi/extension-ui"].map(
  (kind) => `[data-testid="plugin-request-banner"][data-request-kind="${kind}"]`,
);

/**
 * The shell of such a request (bb 0.52 thread-detail `Uq`): its
 * `aria-label` is the request's title, the question's short label or
 * title as the agent wrote it, or the plugin's own "<n> questions", or the
 * title a Pi extension gave its request (translator.ts `questionShellByBb`).
 */
export const QUESTION_SHELL_SELECTOR = QUESTION_REQUESTS.map((request) => `${request} > section[data-testid="plugin-interaction-shell"]`).join(",");

/**
 * The words of a plugin's request for an agent's question outside its
 * form (#359), bb 0.52:
 *
 * - The title in the header of its shell (`QUESTION_SHELL_SELECTOR`): the
 *   toggle, its `aria-label` the title, and the title in a span inside,
 *   with its `title`. bb's own "<n> questions" there is a label
 *   (translator.ts `questionShellByBb`); the button beside it ("Show
 *   details") is bb's.
 * - A Pi extension's request that is no choice (`provider-pi` `po`: a
 *   confirmation, a line or a text to type): its title and message, and
 *   the placeholder of its field. bb's "Yes", "No", "Cancel", "Submit" stay
 *   labels.
 *
 * Part of `USER_CONTENT_SELECTOR`.
 */
export const QUESTION_REQUEST_WORDS_SELECTOR = [
  ...QUESTION_SHELL_SELECTOR.split(",").map((shell) => `${shell} > div:first-child > button:first-child`),
  '[data-request-kind="provider-pi/extension-ui"] form > p',
  '[data-request-kind="provider-pi/extension-ui"] form > :is(input, textarea)',
].join(",");

/**
 * Elements that hold a name a person gave (or bb cloud wrote for them): a
 * thread's title, a section's, a project's, a branch's or a machine's name
 * (`MACHINE_NAME_SELECTOR`), a file's (`FILE_NAME_SELECTOR`); a commit's
 * subject (`COMMIT_SUBJECT_SELECTOR`, `COMMIT_SELECTOR`) and a CSV
 * file's cells (`CSV_CELL_SELECTOR`); the words an agent wrote into the card
 * of its question (`AGENT_CONTENT_SELECTOR`); a person's queued message and
 * a background task's words where bb shows them outside a protected area
 * (`QUEUED_MESSAGE_SELECTOR`, `BACKGROUND_TASK_SELECTOR`), and in a thread's
 * outline, to-do list, plan and question history (`THREAD_WORDS_SELECTOR`);
 * a workflow's name and description (`WORKFLOW_NAME_SELECTOR`) and the
 * words of its progress (`WORKFLOW_PROGRESS_WORDS_SELECTOR`), Codex's
 * goal (`GOAL_OBJECTIVE_SELECTOR`), the title of a plugin's question and a
 * Pi extension's words (`QUESTION_REQUEST_WORDS_SELECTOR`);
 * and the plan and the account a
 * provider names (`PROVIDER_PLAN_SELECTOR`, `USAGE_PANEL_PLAN_SELECTOR`,
 * `ACCOUNT_PLAN_SELECTOR`, `ACCOUNT_NAME_SELECTOR`). Such a name or answer
 * may read exactly like a label ("Question", "Settings", "Today"), so a
 * dictionary hit there proves nothing, and a translated name is one its
 * owner no longer recognizes.
 *
 * The element, its hints and everything inside stay as bb wrote them, as
 * under `translate="no"`: a translation of ours found there gets its English
 * back, and inside a row (rows.ts) such a piece is only ever a fixed slot.
 * Unlike `translate="no"`, nothing inside turns translation back on.
 *
 * Only bb's own markers are listed, each where it holds nothing but the name:
 * a container that also holds bb's labels (a sidebar section with its
 * threads and menus) is never listed whole. README "What is never
 * translated" lists what bb 0.51 renders without such a marker.
 */
/**
 * A prompt's text and a starred prompt's title in the Prompt Library (bb
 * 0.52 prompt-library, #273, tier 2, part 4): the person's own words.
 * - In a row of the list (`rt` in `ft`), with the search's matches in bold
 *   spans inside. The row's meta after them ("Starred 3m ago", a project's
 *   name and a time) is bb's, in a span of its own (`text-2xs`), and
 *   translated.
 * - The title again at the top of the preview (`Vt` in the region `bt`
 *   draws), in the span of the button "Edit title"; the button's hint is
 *   bb's and translated. Matched by its place, as the region's and the
 *   button's `aria-label` are translated. The prompt below it is the SDK's
 *   `Markdown`, protected as a message (`[data-markdown-preview]`).
 */
export const PROMPT_SNIPPET_SELECTOR = [
  '[data-bb-plugin="bb--prompt-library"] [role="option"] > button > span[class~="w-full"][class~="truncate"]:not([class~="text-2xs"])',
  '[data-bb-plugin="bb--prompt-library"] [role="region"] > div[class~="border-b"][class~="px-3"] > button > span[class~="min-w-0"][class~="flex-1"][class~="truncate"]',
].join(", ");

/**
 * The agent's own reason that an MCP gateway's card quotes after who asks
 * (bb 0.52 mcp-gateway app `oi`: "The agent in this thread asks. It says:
 * <q>…</q>", #427). The quote is the agent's words, also where they read
 * like one of bb's ("Settings", a value of the card, a whole warning); the
 * line around it is bb's.
 */
export const MCP_CARD_REASON_SELECTOR = '[data-bb-plugin="bb--mcp-gateway"] section > p[class~="text-xs"][class~="text-muted-foreground"] > q[class~="text-foreground"]';

/**
 * An attachment's name in the composer's chips (bb 0.52 composer `hd`,
 * #343), which reads like a label of bb's where a file is named so
 * ("Settings", "README"):
 * - an image's or a video's chip: its button (`block cursor-zoom-in
 *   rounded-md bg-surface-recessed`, the first child of the chip's
 *   `div.relative`), whose `aria-label` is the name, and the image's `alt`
 *   inside it;
 * - a file's chip, and a file's while it uploads (`yR`, `bR`): the name,
 *   the chip's first child (a `truncate` button or span). The chip's class
 *   set is the composer's own; the chip itself is not protected, its
 *   remove button is bb's.
 * The remove buttons' "Remove <name>" is the table place `attachment`
 * (name-hints.ts `LABEL_PLACES`), the name as written there too.
 *
 * And a message's attachments where no message column protects them (bb
 * 0.52 thread-detail `zF` in `ZL`, a message from another thread, an
 * agent or an automation, #440): an image's or a video's button (its
 * `aria-label` the name or the file's base name, the image's `alt` inside
 * it) in the images' row, and a file's chip in the files' row, a span, a
 * link or a button whose one `truncate` span holds the name and bb's size
 * after it (" · 12 KB", as bb writes it).
 */
export const ATTACHMENT_NAME_SELECTOR = [
  'div.relative > button[class~="block"][class~="cursor-zoom-in"][class~="rounded-md"][class~="bg-surface-recessed"]:first-child',
  'span[class~="max-w-full"][class~="rounded-full"][class~="bg-surface-recessed"][class~="px-2"] > [class~="truncate"]:first-child',
  'div[class~="flex-wrap"][class~="gap-2"] > button[class~="cursor-zoom-in"][class~="overflow-hidden"][class~="rounded-md"][class~="border"]',
  'div[class~="flex-wrap"][class~="gap-1.5"] > [class~="inline-flex"][class~="max-w-full"][class~="rounded-full"][class~="px-2"][class~="py-0.5"] > span[class~="truncate"]:only-child',
].join(", ");

/**
 * An attachment's name in the Tasks app (bb 0.52 `tasks/dist/app.js`,
 * #440), which reads like a label of bb's where a file is named so
 * ("Settings", "Machine"):
 * - every image of the app: its `alt` is the file's name (an image
 *   attached to a comment, `ez`; to a task, `Ty`; in the app's viewer,
 *   `tp`) or empty (a staged upload's thumbnail, `DN`);
 * - a comment's image (`ez`): its caption (`figcaption`), the text and its
 *   `title`. The image's button has the name as its `title` too, kept by
 *   the translator (`TASK_ATTACHMENT_TITLE_SELECTOR`); its `aria-label`
 *   "View <name>" is bb's;
 * - a file's link in a comment (`QB`) and among a task's attachments
 *   (`Ty`): the name above the size (bb's "12 KB", translated);
 * - an image among a task's attachments (`Ty`): the name it shows on
 *   hover, in its button;
 * - the app's viewer (`tp`): the name beside the size; the viewer's
 *   `aria-label` is the name too (`TASK_VIEWER_SELECTOR`), its "Close"
 *   is bb's;
 * - a staged upload of a new task or a comment (`qs`): the name in its
 *   chip; the chip's buttons ("Retry upload of <name>", "Remove <name>")
 *   and its error are bb's.
 * Part of `USER_CONTENT_SELECTOR`.
 */
export const TASK_ATTACHMENT_NAME_SELECTOR = [
  '[data-bb-plugin="tasks"] img',
  '[data-bb-plugin="tasks"] figure > figcaption',
  '[data-bb-plugin="tasks"] a[download] > span[class~="min-w-0"] > span[class~="block"][class~="truncate"]:first-child',
  '[data-bb-plugin="tasks"] button[title] > span[class~="absolute"][class~="truncate"]',
  '[data-bb-plugin="tasks"] div[role="dialog"] > div > span[class~="max-w-72"][class~="truncate"]:first-child',
  '[data-bb-plugin="tasks"] span[class~="inline-flex"][class~="rounded-md"][class~="border"] > span[class~="max-w-40"][class~="truncate"]',
].join(", ");

/**
 * The Tasks app's hints that are an attachment's name on an element that
 * holds bb's words too (#440): the `title` of a comment's image button
 * (`ez`, its `aria-label` "View <name>" is bb's), and the `aria-label` of
 * the app's viewer (`tp`, a dialog whose first child is the image; its
 * "Close" button is bb's). The translator keeps them (`keptHint`).
 */
export const TASK_ATTACHMENT_TITLE_SELECTOR = '[data-bb-plugin="tasks"] figure > button[title]';
export const TASK_VIEWER_SELECTOR = '[data-bb-plugin="tasks"] div[role="dialog"][aria-label]';

/**
 * The plugin SDK's media viewer (bb 0.52 `plugin-sdk-thread-members`
 * `ct`, in a portal on the page's body, #440): its title for a screen
 * reader (`h2`, `sr-only`), its image (the `alt`) or its video (the
 * `aria-label`). bb opens it on
 * - a composer's or a message's attachment: titled "Attached media
 *   preview", the image or the video named by the attachment's name (the
 *   only video the viewer shows);
 * - an image in the timeline's Markdown: "Timeline image preview", the
 *   image's alt as the agent wrote it;
 * - an image of a file preview: titled and named by the file's path (bb's
 *   "Image preview" while it loads, its status in place of the image);
 * - an image of a diff: "<path> image preview", the image named by the
 *   path (and bb's caption in brackets);
 * - bb's: "Expanded image preview" and "Expanded image", a viewed or
 *   generated image ("Viewed image: <name>" both), a plugin's screenshots
 *   ("<plugin> screenshots", "<plugin> screenshot 2").
 * The names and the agent's words stay as written; bb's words are
 * translated (translator.ts `mediaViewerByBb`). Part of
 * `USER_CONTENT_SELECTOR`.
 */
export const MEDIA_VIEWER_SELECTOR = [
  'div[role="dialog"][class~="cursor-zoom-out"] > h2',
  'div[role="dialog"][class~="cursor-zoom-out"] > img',
  'div[role="dialog"][class~="cursor-zoom-out"] > video',
].join(", ");

/**
 * The media viewer's own titles (`MEDIA_VIEWER_SELECTOR`) whose medium bb
 * names itself: an expanded image ("Expanded image"). Another value under
 * such a title is a name. A file preview's image tab titles the viewer
 * "Image preview" only while it loads, with bb's status in place of the
 * image (no medium: the title is bb's). bb's fallbacks for an attachment ("Attached
 * image") and an image of the timeline ("Image") never show: the viewer
 * opens on an item, which has its name or alt then, so under "Attached
 * media preview" and "Timeline image preview" the medium's name is always
 * a person's or an agent's, also where it reads "Attached image".
 */
export const MEDIA_VIEWER_FALLBACKS: ReadonlyMap<string, string> = new Map([["Expanded image preview", "Expanded image"]]);

/** The media viewer's titles over a person's or an agent's media (`MEDIA_VIEWER_SELECTOR`): an attachment's, an image of the timeline's. */
export const MEDIA_VIEWER_NAMED_TITLES: readonly string[] = ["Attached media preview", "Timeline image preview"];

/** How bb names a viewed or a generated image in the media viewer, its title and its image alike (`MEDIA_VIEWER_SELECTOR`). */
export const MEDIA_VIEWER_LEADS: readonly string[] = ["Viewed image: ", "Generated image: "];

/** The end of the media viewer's title over a diff's image, after the path (`MEDIA_VIEWER_SELECTOR`). */
export const MEDIA_VIEWER_DIFF_TITLE = " image preview";

export const USER_CONTENT_SELECTOR = [
  // bb's ThreadTitle: sidebar rows, the thread header, the command palette,
  // the phone's recent threads, child and archived threads. The class is
  // bb's styling hook for the title; its `title` hint is the title as well.
  ".bb-thread-title",
  // The thread's title in the "Thread archived" notification and in its
  // entry in the notification center: a button around the ThreadTitle,
  // whose `title` hint is the title again.
  '[data-testid="app-toast-description"] button:has(> .bb-thread-title)',
  '[data-testid="notification-row"] button:has(> .bb-thread-title)',
  // The name in the header of a section in the sidebar ("Today"), with its
  // `title`. bb's own groups ("Pinned", "Threads") carry no section id; the
  // header's buttons ("Collapse Today section") are not `span[title]`.
  '[data-sidebar-section-id] > [data-sidebar="group-label"] span[title]',
  // The same name in the header of a section nested in a project: bb's
  // header row there has no group label and its name span no `title`.
  "[data-sidebar-section-id] > [data-sidebar-rename-row] > span > span.truncate",
  // The name in the header of a project in the sidebar (organized by
  // project). Personal is bb's own project, named by bb, and stays a label.
  '[data-sidebar-project-id]:not([data-sidebar-project-id="proj_personal"]) > [data-sidebar-sticky-group] > [data-sidebar="group-label"] span[title]',
  // A custom section's and a project's name in the thread list's
  // customize list. Personal is bb's, as above.
  GROUP_CUSTOMIZE_NAME_SELECTOR,
  // The name in a project's row in Settings → Projects: the project's icon,
  // then the name; its hints "Open <name> settings" and "<name> actions"
  // hold it as written (name-hints.ts). Personal is bb's, as above.
  '[data-project-row] > a[href*="/settings/projects/"]:not([href$="/proj_personal"]) > div > div:first-child > svg + span',
  // A project in the composer's project picker: its value is the project's
  // id. "All projects", "New project" and "No project" have other values.
  '[role="option"][data-value^="proj_"]:not([data-value="proj_personal"])',
  // The project under a thread's composer and above an automation's
  // prompt: bb's OptionDisplay led by the Folder icon.
  PROJECT_DISPLAY_NAME_SELECTOR,
  // The project in the composer's project button on the new thread screen
  // and in Settings → Archived threads' filter: the labels led by the
  // Folder icon (bb's Personal and "All projects" there, `namedByBb`).
  PROJECT_CONTROL_LABEL_SELECTOR,
  // The branch of a thread's workspace under its composer. Only a branch
  // (or a detached commit) is a button, copied on click; "detached HEAD",
  // "empty repo" and the like are a plain span.
  "button[data-promptbox-hide-branch-compact]",
  // An existing branch in the branch picker of a new thread's workspace
  // (worktree and checkout), with its `title`. The picker's actions ("New
  // branch", "Checkout", "Use …") and worktree rows have other values.
  'button[data-branch-picker-row][data-value^="branch:"]',
  // A person's project in the header of its group in Settings → Archived
  // threads; bb's "Unknown project" there is a label (`namedByBb`).
  ARCHIVED_GROUP_NAME_SELECTOR,
  // A project's, a section's, a folder's, a file's or an attachment's
  // name, a file's parent path and a thread's project in the composer's
  // mention menu; a plugin's mention item's label and subtitle there, a
  // command's name and a skill's or a person's description in the
  // commands menu, a plugin's mention provider's label (#303, #312, #313).
  MENTION_NAME_SELECTOR,
  MENTION_MENU_SELECTOR,
  // The last crumb of a project's settings page: Settings › Projects ›
  // name (before the name is known, the crumbs end at "Projects").
  'li:has(> a[href$="/settings/projects"]) + li > [aria-current="page"]',
  // The worktree plugin's warm worktrees (Settings → Plugins → Worktree):
  // the title of each row in the list of projects (the only list there
  // with an `aria-label`) and in the lists nested in it, a project's,
  // a machine's or a folder's name; the hints of the rows hold them as
  // written (name-hints.ts). bb's "Folder worktrees" there is a row
  // without a title; its meta ("1 ready") is no title either.
  '[data-bb-plugin="environment-git-worktree"] [role="list"][aria-label] [role="listitem"] > div:first-child > div > span:first-child',
  // A machine's projects on its settings page (Settings → Machines → a
  // machine, the row "Projects"): bb's label row, its label first, then a
  // link to each project's settings, its text the name, with bb's " · "
  // between them. Personal is bb's, as above.
  'span:first-child + div > span.truncate > span > a[href*="/settings/projects/"]:not([href$="/proj_personal"])',
  // A folder's name on a project's settings page (a machine's checkout and
  // its extra folders): bb's settings row whose title is the folder's last
  // path segment and whose description is the whole path in a monospace
  // span (bb 0.52 ProjectDetailSettingsView, the only row of that shape).
  FOLDER_ROW_NAME_SELECTOR,
  // An account's label, an MCP connection's and an automation's name in
  // their rows, an automation's and a skill's name heading its page: the
  // names the hints there hold as written.
  PLUGIN_RESOURCE_NAME_SELECTOR,
  // An account's title in bb harness's list of signed-in accounts (#330).
  HARNESS_ACCOUNT_TITLE_SELECTOR,
  // A thread's title in the Storage & retention panel (#273).
  STORAGE_THREAD_TITLE_SELECTOR,
  // A task's title and a board card's labels in the Tasks app, a pull
  // request's title in GitHub PR Status's list (#273).
  TASK_TITLE_SELECTOR,
  // A child thread's title above its card in the parent.
  CHILD_TITLE_SELECTOR,
  // A thread's title in a timeline row: a parent change, a child's notice.
  TIMELINE_THREAD_LINK_SELECTOR,
  // A file's or a folder's name in the Info panel, the Diff tab, the file
  // search, the folder browser, a file preview and the Monaco editor's
  // file list.
  FILE_NAME_SELECTOR,
  // A commit's subject in the Info panel; a commit's sha and subject in
  // the commit chip and the Diff tab's picker.
  COMMIT_SUBJECT_SELECTOR,
  COMMIT_SELECTOR,
  // A CSV file's cells in its preview.
  CSV_CELL_SELECTOR,
  // The GitHub plugin's search suggestions: what the query gets; its
  // avatars and Markdown images, whose hints are logins or an author's;
  // titles, labels, check names, logins, paths and branches as on GitHub.
  GITHUB_SUGGESTION_SELECTOR,
  GITHUB_IMAGE_SELECTOR,
  GITHUB_CONTENT_SELECTOR,
  MACHINE_NAME_SELECTOR,
  AGENT_CONTENT_SELECTOR,
  PROVIDER_PLAN_SELECTOR,
  USAGE_PANEL_PLAN_SELECTOR,
  // An account's plan in the Account Pooler's row and details dialog;
  // bb's "API key" and "OAuth" there are labels (`namedByBb`).
  ACCOUNT_PLAN_SELECTOR,
  // An account's name in the usage panel and on Settings → Usage.
  ACCOUNT_NAME_SELECTOR,
  // A queued message's `title` in its row and the queue while it loads;
  // a background task's description, a script's call and notice (#353).
  QUEUED_MESSAGE_SELECTOR,
  BACKGROUND_TASK_SELECTOR,
  // The thread's outline, the to-do list, the plan's steps and prompt, a
  // question's history (#353).
  THREAD_WORDS_SELECTOR,
  // A workflow's name and description, Codex's goal, the title of a
  // plugin's question and a Pi extension's words (#359).
  WORKFLOW_NAME_SELECTOR,
  GOAL_OBJECTIVE_SELECTOR,
  QUESTION_REQUEST_WORDS_SELECTOR,
  // A workflow's phases, its agents' labels and errors, the run's error or
  // summary (#364).
  WORKFLOW_PROGRESS_WORDS_SELECTOR,
  // A prompt's text and a starred prompt's title in the Prompt Library's
  // list (#273, tier 2, part 4).
  PROMPT_SNIPPET_SELECTOR,
  // An attachment's name in the composer's chips (#343) and a message's
  // outside its column (#440).
  ATTACHMENT_NAME_SELECTOR,
  // An attachment's name in the Tasks app, the media viewer's names (#440).
  TASK_ATTACHMENT_NAME_SELECTOR,
  MEDIA_VIEWER_SELECTOR,
  // The agent's reason that an MCP gateway's card quotes (#427).
  MCP_CARD_REASON_SELECTOR,
].join(",");

/**
 * Where the untranslated-strings collection reads nothing: the places of
 * `USER_CONTENT_SELECTOR` (the translator leaves them alone anyway), and
 * places that show a name among labels the translation does translate. A
 * name is no label of bb's, even one that reads like a label ("Release").
 */
export const UNCOLLECTED_SELECTOR = [
  USER_CONTENT_SELECTOR,
  // The link over a thread's row in the sidebar: empty, its `aria-label`
  // "Open <title>" (or "Open <title> (unsubmitted draft)"). Only the
  // thread's sidebar hints translate it, around the title the row shows
  // (name-hints.ts); the title never reaches the untranslated strings.
  "a[data-sidebar-thread-id]",
  // The composer's project button: the project's name, its `aria-label`
  // "Project: <name>".
  "[data-promptbox-project-control]",
  // A thread's title under the pointer while it is dragged: onto another
  // thread, and in the drag overlay.
  "[data-sidebar-nest-drop-preview]",
  "[data-sidebar-section-drag-overlay]",
  // Every row of a branch picker: the Git panel's rows carry the branch's
  // name in `data-value` and `title` without the "branch:" prefix.
  "button[data-branch-picker-row]",
  // A machine's and a project's row in the settings: the link's
  // `aria-label` is "Open <name>"; it shows the name with bb's labels.
  'a[href*="/settings/machines/"]',
  'a[href*="/settings/projects/"]',
  // The whole row, for its menu button "<name> actions".
  "[data-machine-row]",
  "[data-project-row]",
  // A thread found by the search: its project's name, cut into pieces by
  // the highlight of what was searched (`<mark>`), and its age.
  "[data-palette-thread-metadata]",
  // A machine in the machine picker: the option's `aria-label` and its
  // content are the machine's name; its value is "machine:<id>".
  '[role="option"][data-value^="machine:"]',
  "[data-machine-target-content]",
  // A machine's row on the updates page: its name, and "Update <name>".
  "[data-updates-machine]",
  // The heading of a machine's group in the machine list.
  MACHINE_NAME_TEXT_SELECTOR,
  // A login in the GitHub plugin's menu of assignable users, with bb's
  // " (you)" after the viewer's.
  GITHUB_LOGIN_TEXT_SELECTOR,
  // The machine a new tab's terminal starts on: its `title` is "Machine:
  // <name>".
  TERMINAL_HOST_SELECTOR,
].join(",");

/**
 * The insides of the prompt editor (Tiptap/ProseMirror). It keeps its own
 * model of the document and re-renders a node on any attribute change of
 * ours: measured in live bb, 120 mutations per second in an endless
 * ping-pong. So the plugin writes no attribute in here, not even to put the
 * English back. The editor's own attributes are outside this rule, so its
 * aria-label is still translated. The grey placeholder inside it is
 * translated by a stylesheet instead (see placeholder-style.ts).
 */
export const EDITOR_INSIDE_SELECTOR = ".ProseMirror *,.tiptap *";

/**
 * Attribute protection is narrower: an input's content must not be touched, but
 * its `placeholder` and `aria-label` are interface labels, the very thing the
 * plugin is installed for ("Search threads", "Reply…"). Only places where an
 * attribute value may be user data are listed here.
 */
const ATTRIBUTE_PROTECTED_AREAS: readonly string[] = [
  "[data-markdown-preview]",
  "[data-message-column]",
  PLUGIN_OVERVIEW_SELECTOR,
  SKILL_REGISTRY_DESCRIPTION_SELECTOR,
  "[data-timeline-file-diff]",
  "[data-prompt-mention]",
  "[data-bb-i18n-skip]",
  // Kept for pages marked by the plugin this one grew out of.
  "[data-bb-ru-skip]",
  "pre",
  "code",
  ".cm-editor",
  ".monaco-editor",
  // The insides of the prompt editor: never written, see above.
  EDITOR_INSIDE_SELECTOR,
  "style",
  "script",
  "noscript",
  "template",
];
export const ATTRIBUTE_PROTECTED_SELECTOR = ATTRIBUTE_PROTECTED_AREAS.join(",");

/**
 * What protects an element besides its being a `pre` (`PROTECTED_SELECTOR`,
 * `ATTRIBUTE_PROTECTED_SELECTOR` without "pre"): a row's body, a `pre`
 * read as the one exception (#385, #394, translator.ts `rowDetail`), stays
 * protected where it carries another mark itself (`data-bb-i18n-skip`,
 * `contenteditable`).
 */
export const PROTECTED_BESIDES_PRE = [...new Set([...PROTECTED_AREAS, ...ATTRIBUTE_PROTECTED_AREAS])].filter((area) => area !== "pre").join(",");

/**
 * bb's own buttons under a message (#460, bb 0.52 thread-detail `vB`):
 * the actions of its action row ("Copy message", "Edit message", a
 * plugin's action; `pB`, each with a tooltip of its label, `mB`) and the
 * button of its menu ("Message actions"), all icons with an `aria-label`.
 * bb draws the row inside the message's column (`[data-message-column]`),
 * which keeps every hint as written; these buttons are read all the same
 * (translator.ts `messageAction`): only their own hints, never what the
 * message says, nor the row's metadata (`[data-message-action-metadata]`,
 * a plugin's slots) beside them.
 */
export const MESSAGE_ACTION_SELECTOR =
  "[data-message-column] div.absolute.top-0.flex.w-max.items-center > div.flex.max-w-full.items-center.overflow-hidden > button[aria-label]";

/**
 * What protects a message's action button besides the message's column
 * (`MESSAGE_ACTION_SELECTOR`): any other protected area around it, a
 * message's text, `data-bb-i18n-skip`, and the row's metadata, keeps its
 * hints as written (so do `translate="no"` and a name a person gave,
 * which the translator looks at itself).
 */
export const ATTRIBUTE_PROTECTED_BESIDES_MESSAGE_COLUMN = [
  ...ATTRIBUTE_PROTECTED_AREAS.filter((area) => area !== "[data-message-column]"),
  // The row's metadata: plugins' slots, whose markup may look like bb's row.
  "[data-message-action-metadata]",
].join(",");

/**
 * Values of the HTML `translate` attribute
 * (https://html.spec.whatwg.org/#attr-translate), ASCII case-insensitive:
 * "no" turns translation off, "yes" or an empty value turns it back on, any
 * other value inherits. The translator walks them in `translationOff`
 * (translator.ts); the live check reads the same patterns.
 */
export const TRANSLATE_NO = /^no$/i;
export const TRANSLATE_YES = /^(?:yes)?$/i;

/**
 * Attributes whose values the user sees. `data-placeholder` is how Tiptap and
 * a few other widgets carry a hint that CSS shows through
 * `content: attr(data-placeholder)`. Inside the prompt editor that attribute is
 * protected, and the stylesheet from placeholder-style.ts covers it.
 */
export const TRANSLATABLE_ATTRIBUTES = [
  "placeholder",
  "data-placeholder",
  "aria-label",
  "title",
  "alt",
] as const;

/**
 * Strings longer than this are not collected as missing and are not matched
 * against templates: they are almost certainly not interface labels.
 *
 * The ceiling does not apply to exact dictionary hits. Some settings
 * descriptions are longer ("Keep bb responsive when agents saturate the CPU.
 * …"), and an exact match is safe at any length: a person's text never equals
 * a whole curated description by accident, and the conversation is protected
 * by subtrees anyway.
 */
export const MAX_STRING_LENGTH = 240;

/** Turns a string into a dictionary key: trimmed, inner whitespace collapsed. */
export function normalizeKey(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

/**
 * Whether a string is worth collecting as missing. Drops empty and too long
 * strings and those without a single Latin letter (numbers, icon glyphs,
 * paths).
 */
export function isCandidateString(raw: string): boolean {
  const key = normalizeKey(raw);
  if (key.length === 0 || key.length > MAX_STRING_LENGTH) return false;
  return /[A-Za-z]/.test(key);
}

/**
 * Own entries only: a text node reading "constructor" must not resolve to
 * `Object.prototype.constructor`.
 */
function lookup(
  dictionary: Readonly<Record<string, string>>,
  key: string,
): string | undefined {
  if (!Object.prototype.hasOwnProperty.call(dictionary, key)) return undefined;
  const value = dictionary[key];
  return typeof value === "string" ? value : undefined;
}

const scanLimits = new WeakMap<object, number>();

/**
 * The longest raw value worth looking at for this dictionary. A text node
 * longer than twice its longest key cannot normalize down to any key (unless
 * it is mostly whitespace, which interface labels are not), so it is dropped
 * with one length comparison, before any regex touches it. The live check's
 * page reads a row's title with the same limit (#464).
 */
export function scanLimit(dictionary: Readonly<Record<string, string>>): number {
  let limit = scanLimits.get(dictionary);
  if (limit === undefined) {
    let longest = MAX_STRING_LENGTH;
    for (const key in dictionary) {
      if (key.length > longest) longest = key.length;
    }
    limit = longest * 2;
    scanLimits.set(dictionary, limit);
  }
  return limit;
}

export const TRAILING_PUNCTUATION = /^(.*?[^\s.:!?…])(\.\.\.|[.:!?…])$/;

/**
 * Chinese and Japanese text takes full-width marks: "设置：", "設定：", not
 * "设置:". The mark that follows a dictionary value is converted when the
 * value ends in a Han or kana character (or the long-vowel mark "ー"); Latin
 * values (Russian, German, or "Git" in Chinese) keep it. Korean is written
 * with ASCII marks, so a Hangul value keeps them too ("설정:").
 */
const FULL_WIDTH: Readonly<Record<string, string>> = {
  ".": "。",
  ":": "：",
  "!": "！",
  "?": "？",
  "...": "…",
};
const ENDS_IN_CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]$/u;

function trailingMark(base: string, mark: string): string {
  return ENDS_IN_CJK.test(base) ? (FULL_WIDTH[mark] ?? mark) : mark;
}
const EDGES = /^(\s*)([\s\S]*?)(\s*)$/;

/** What `translateValue` can match a string against besides exact keys. */
export interface TemplateMatcher {
  translate(key: string): string | null;
  /**
   * Names the template that matched as well; `PatternMatcher` has it. With
   * it, the pieces of a template's `{label}` values are translated through
   * `translateLabel` (patterns.ts).
   */
  match?(
    key: string,
    translateLabel?: (piece: string, message?: boolean) => string | null,
    source?: (start: number, end: number) => string,
    messagesOnly?: boolean,
  ): { readonly template: string; readonly text: string } | null;
  /**
   * Whether `key`, longer than the templates' `MAX_STRING_LENGTH`, is a
   * work summary of several concepts, which `match` reads concept by
   * concept, each within the limit (patterns.ts, #263): bb 0.52's longest
   * runs past 240 characters. `PatternMatcher` has it.
   */
  isLongSummary?(key: string): boolean;
}

/**
 * Reads a stretch of `key` (`normalizeKey(core)`, `core` trimmed) from
 * `core` itself: where each character of the key starts in `core`, and a run
 * of whitespace the key collapsed into one space as a whole. A template's
 * name thus keeps the spaces bb wrote (a no-break space, two spaces) instead
 * of the key's single ASCII space (#141). `null` when the key has nothing
 * that differs from `core`, so the key's slice is the text.
 */
function sourceOf(core: string, key: string): ((start: number, end: number) => string) | null {
  if (core === key) return null;
  const offsets: number[] = [];
  for (let at = 0; at < core.length; ) {
    offsets.push(at);
    if (WHITESPACE.test(core[at]!)) {
      while (at < core.length && WHITESPACE.test(core[at]!)) at += 1;
    } else {
      at += 1;
    }
  }
  // The key is `core` with its runs of whitespace collapsed; anything else
  // (which normalizeKey never makes) keeps the key's own text.
  if (offsets.length !== key.length) return null;
  offsets.push(core.length);
  return (start, end) => core.slice(offsets[start], offsets[end]);
}
const WHITESPACE = /\s/;

/**
 * How deep `{label}` values are translated: a piece may be matched by a
 * template of its own ("last seen 3h ago" by "last seen {label}", its "3h
 * ago" by "{n}h ago"), and no deeper than this.
 */
const LABEL_DEPTH = 3;

/**
 * A context entry's translation of a key in the place being translated, or
 * `undefined` when no entry of that key holds there (see context.ts). The
 * translator builds one per label; without a DOM there is none.
 */
export type ContextLookup = (key: string) => string | undefined;

/**
 * How `translateValue` treated a value, step by step, for tools that explain
 * a translation (`bb i18n translate`). `translateValue` itself is
 * `resolveValue(...).output`, so the explanation cannot drift from what bb
 * shows.
 */
export interface Resolution {
  /** The value trimmed with inner whitespace collapsed; "" when skipped. */
  readonly key: string;
  /** Why nothing was looked up: blank, or longer than any key could be. */
  readonly skipped?: "blank" | "too-long";
  /**
   * What matched: the key itself, the key without its trailing mark (the
   * dictionary has "Settings", the value reads "Settings:"), a context entry
   * of either, or a template.
   */
  readonly via?: "exact" | "punctuation" | "context" | "template";
  /** The dictionary key that matched (`exact`, `punctuation`, `context`). */
  readonly entry?: string;
  /** The template's English as written in patterns.json (`template`). */
  readonly template?: string;
  /**
   * The translation of `key`, a template's names, numbers and untranslated
   * pieces as bb wrote them (`sourceOf`). Equal to `key` or to bb's text
   * (or empty) means the entry keeps the label English on purpose, and
   * `output` is `null`.
   */
  readonly hit?: string;
  /** What replaces the value, edge whitespace kept, or `null` to leave it. */
  readonly output: string | null;
}

/**
 * Looks up the translation of a value taken from the DOM.
 *
 * Returns the replacement with the original's edge whitespace kept (React often
 * produces text nodes like `" Settings "`), or `null` when neither the
 * dictionary nor a template knows the string. Exact keys match at any length;
 * templates only up to `MAX_STRING_LENGTH`. Matching is always on the whole
 * string: that is what protects user text, since a phrase a person wrote
 * almost never equals a whole button label.
 */
export function translateValue(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
  templates: TemplateMatcher | null = null,
  context: ContextLookup | null = null,
): string | null {
  return resolveValue(dictionary, raw, templates, context).output;
}

/**
 * `translateValue` with the steps that led to its answer.
 *
 * Order: a context entry of the key, the exact key, then the same two for the
 * key without its trailing mark, then templates. A context entry that holds
 * is more specific than the exact key of the same text; where none holds,
 * the lookup is the one without context.
 */
export function resolveValue(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
  templates: TemplateMatcher | null = null,
  context: ContextLookup | null = null,
): Resolution {
  return resolveAt(dictionary, raw, templates, context, 0);
}

function resolveAt(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
  templates: TemplateMatcher | null,
  context: ContextLookup | null,
  depth: number,
  messagesOnly = false,
): Resolution {
  if (raw.length > scanLimit(dictionary)) return { key: "", skipped: "too-long", output: null };

  const edges = EDGES.exec(raw);
  const [, leading = "", core = "", trailing = ""] = edges ?? [];
  if (!core) return { key: "", skipped: "blank", output: null };

  const key = normalizeKey(core);
  let via: Resolution["via"];
  let entry: string | undefined;
  let template: string | undefined;
  let hit = context?.(key);

  if (hit !== undefined) {
    via = "context";
    entry = key;
  } else {
    hit = lookup(dictionary, key);
    if (hit !== undefined) {
      via = "exact";
      entry = key;
    }
  }
  if (hit === undefined) {
    // "Settings:" and "Loading…" live in the dictionary without the trailing mark.
    const punctuation = TRAILING_PUNCTUATION.exec(key);
    if (punctuation) {
      const baseKey = punctuation[1]!;
      const contextual = context?.(baseKey);
      const base = contextual ?? lookup(dictionary, baseKey);
      if (base !== undefined && base.length > 0) {
        hit = base + trailingMark(base, punctuation[2]!);
        via = contextual !== undefined ? "context" : "punctuation";
        entry = baseKey;
      }
    }
  }

  if (
    hit === undefined &&
    templates !== null &&
    (key.length <= MAX_STRING_LENGTH || templates.isLongSummary?.(key) === true)
  ) {
    if (templates.match !== undefined) {
      // A piece of a `{label}` value is a label of its own, without the
      // place's context entries: they are written for whole labels.
      const translateLabel =
        depth < LABEL_DEPTH
          ? (piece: string, message?: boolean): string | null => {
              // A `{message}` (patterns.ts) is one of bb's messages as a
              // whole: an exact key or another message template, never a
              // template that reads a piece of it as a label or a name.
              const resolved = resolveAt(dictionary, piece, templates, null, depth + 1, message === true);
              return resolved.hit === undefined || resolved.hit.length === 0 ? null : resolved.hit;
            }
          : undefined;
      const found = templates.match(key, translateLabel, sourceOf(core, key) ?? undefined, messagesOnly);
      if (found !== null) {
        hit = found.text;
        template = found.template;
      }
    } else {
      hit = templates.translate(key) ?? undefined;
    }
    if (hit !== undefined) via = "template";
  }

  // A template's names come from bb's text (`sourceOf`): its translation
  // reads like `core`, not `key`, where it keeps a label English.
  const output =
    hit === undefined || hit.length === 0 || hit === key || hit === core ? null : `${leading}${hit}${trailing}`;
  return { key, via, entry, template, hit, output };
}

/**
 * Strings not worth collecting: the label is built on the fly from user data or
 * counters ("Codex · 31% 5h", "Open <thread title> — Unread thread
 * succeeded"). Such a string can never be a dictionary key, and it clutters the
 * list of misses.
 */
const DYNAMIC_MARKERS = /[0-9·%]/;
/**
 * Cyrillic (Russian and Ukrainian letters alike: «і», «ї», «є», «ґ» lie
 * outside А-я), Han, kana or Hangul: already translated, or someone else's
 * text.
 */
const TRANSLATED_SCRIPT =
  /[\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
/** Paths and file names. */
const PATH_LIKE = /[/\\]/;
/**
 * kebab-case: how names of skills, plugins and branches look. Only one-word
 * strings are checked: hyphens are everywhere in normal text ("built-in
 * palette", "third-party marketplace"), and dropping such phrases would lose
 * real labels.
 */
const IDENTIFIER = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;
/** A single all-lowercase word is an identifier too, not a label. */
const LONE_LOWERCASE = /^[a-z0-9.]+$/;

/** Key for the untranslated-strings collection, or `null` if not a candidate. */
export function missingKey(
  dictionary: Readonly<Record<string, string>>,
  raw: string,
): string | null {
  // Length first: a huge text node is dropped before any regex runs on it.
  if (raw.length === 0 || raw.length > MAX_STRING_LENGTH * 4) return null;
  if (!isCandidateString(raw)) return null;
  const key = normalizeKey(raw);
  if (lookup(dictionary, key) !== undefined) return null;
  // Meaningful labels only: at least two letters, not a lone symbol.
  if (!/[A-Za-z]{2}/.test(key)) return null;
  if (DYNAMIC_MARKERS.test(key)) return null;
  // Cyrillic, Chinese, Japanese or Korean inside means either already translated or someone else's text.
  if (TRANSLATED_SCRIPT.test(key)) return null;
  if (PATH_LIKE.test(key)) return null;
  if (IDENTIFIER.test(key)) return null;
  if (LONE_LOWERCASE.test(key)) return null;
  return key;
}
