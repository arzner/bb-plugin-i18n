/**
 * Swaps interface labels in the live DOM of the bb app.
 *
 * bb has no i18n layer: strings are written straight into JSX. So the plugin
 * works as a content script: it walks text nodes and translates those that
 * exactly match the dictionary, and a MutationObserver catches whatever React
 * renders later.
 *
 * Every swap remembers the original, so `revert()` brings the interface back
 * to English without reloading the window.
 */

import { isBbApprovalTitle, translateApprovalLine, type ApprovalKind, type ApprovalLabels } from "./approval-card.js";
import { bbStrings } from "./collection.js";
import { Collector, instanceOf, isTemplate, namesIn } from "./collector.js";
import type { ContextMarkup, ContextProbe, ContextRules } from "./context.js";
import type { RowEntry, RowMatch, RowPiece, RowRules } from "./rows.js";
import {
  CHANGED_FILE_BUTTON,
  LABEL_PLACES,
  THREAD_INDICATOR_LABELS,
  readLabel,
  readNotice,
  SETUP_BODY_FIRST_WORDS,
  SETUP_BODY_LEADS,
  toldHolds,
  toldOf,
  translateNotice,
  type LabelHolder,
  type LabelPlace,
  type LabelTold,
  type NameHintEntry,
  type NoticeBody,
  type NoticeRow,
  type NamePlace,
  type NameHintRules,
  type PlaceNames,
} from "./name-hints.js";
import { commandTitlePlace, translateCommandTitles } from "./command-titles.js";
import { LABEL_SEPARATOR, LINE_BREAK } from "./patterns.js";
import { mayBePullRequestLabel, pullRequestLabelKind, translatePullRequestLabel, type PullRequestWords } from "./pull-request-labels.js";
import { isUpdateHint, mayBeUpdateHint, translateUpdateHint, UPDATE_ACTION_PLACE, updateRowOf, type UpdateHintWords } from "./update-hints.js";
import { splitUsageHints, type UsageHint, type UsagePanelRules } from "./usage-panel.js";
import { TitleTranslator } from "./title-translator.js";
import * as dom from "./dom.js";
import { installLayoutStyle } from "./layout-style.js";
import type { TitleRules } from "./titles.js";
import {
  EDITOR_PLACEHOLDER_SELECTOR,
  EDITOR_SELECTOR,
  EDITOR_PLACEHOLDERS,
  MAX_FOUND_PLACEHOLDERS,
  PLACEHOLDER_KEPT_SELECTOR,
  buildPlaceholderCss,
  installPlaceholderStyle,
} from "./placeholder-style.js";
import {
  isPluginCaption,
  MAX_DESCRIPTION_LENGTH,
  pluginIdOfHref,
  pluginIdOfPath,
  type PluginIdentity,
  type PluginNameRules,
} from "./plugin-names.js";
import {
  isAgentRowPiece,
  isBbChildPrompt,
  isBbChildPromptOfAnyKind,
  isReasoningHeading,
  isValueToolLead,
  rowHoldsAgentWords,
  TOOL_NAME_LEADS,
  type ChildCardKind,
} from "./agent-words.js";
import { BB_TOOL_DONE_LABELS } from "./dictionaries/bb-strings.js";
import { NAME_SENTENCE_PIECES, sentenceNames } from "./name-sentences.js";
import {
  joinRowStatus,
  joinSummaryStatus,
  rowHintTail,
  splitSummaryStatus,
  translateRowHint,
  type RowHintTail,
} from "./summary-status.js";
import {
  QUEUED_ANY_WAIT,
  QUEUED_NOTICE,
  QUEUED_ROW,
  QUEUED_WAIT,
  QUEUED_RETRY_CELL,
  queuedArea,
  queuedNotice,
  queuedReading,
  readRetryStatus,
  translateCountdown,
  translateRetryStatus,
  type QueuedPlace,
  type QueuedReading,
  type RetryStatus,
} from "./queued-status.js";
import {
  ACCOUNT_DIALOG_SELECTOR,
  ACCOUNT_PLAN_FALLBACKS,
  ACCOUNT_PLAN_SELECTOR,
  AGENT_TITLE_SELECTOR,
  APPROVAL_CARD_SELECTOR,
  APPROVAL_COMMAND_SELECTOR,
  APPROVAL_DETAIL_SELECTOR,
  APPROVAL_TITLE_SELECTOR,
  APPROVAL_TOOL_SELECTOR,
  ARCHIVED_GROUP_NAME_SELECTOR,
  ATTRIBUTE_PROTECTED_BESIDES_MESSAGE_COLUMN,
  ATTRIBUTE_PROTECTED_SELECTOR,
  CHILD_CARD_IN_PANEL,
  CHILD_PANEL_SELECTOR,
  CHILD_PROMPT_SELECTOR,
  COMMIT_SELECTOR,
  CONCURRENCY_HOST_ROW_SELECTOR,
  CONTEXT_MARKUP_SELECTORS,
  CSV_CELL_SELECTOR,
  EDITOR_INSIDE_SELECTOR,
  FILE_PATH_TITLE_SELECTOR,
  GITHUB_LIST_TIME_SELECTOR,
  GITHUB_LOGIN_TEXT_SELECTOR,
  GITHUB_REPO_TEXT_SELECTOR,
  GITHUB_REPOSITORY,
  GOAL_OBJECTIVE_FALLBACK,
  GOAL_OBJECTIVE_SELECTOR,
  ICON_ROW_TITLE_SELECTOR,
  inQuestionForms,
  MACHINE_CHECKBOX_NAME,
  MACHINE_CHECKBOX_SELECTOR,
  MACHINE_CUSTOMIZE_NAME_SELECTOR,
  MACHINE_GROUP_NAME_SELECTOR,
  MACHINE_NAME_FALLBACKS,
  MACHINE_NAME_LABEL_SELECTOR,
  MACHINE_NAME_SELECTOR,
  MEDIA_VIEWER_DIFF_TITLE,
  MEDIA_VIEWER_FALLBACKS,
  MEDIA_VIEWER_LEADS,
  MEDIA_VIEWER_NAMED_TITLES,
  MEDIA_VIEWER_SELECTOR,
  MACHINE_NAME_TEXT_SELECTOR,
  MACHINE_PICKER_LABEL,
  MACHINE_TOKEN_NAME_SELECTOR,
  MENTION_COMMAND_DETAIL_SELECTOR,
  MENTION_GROUP_HEADING_SELECTOR,
  MENTION_LABEL_SELECTOR,
  MENTION_MENU_SELECTOR,
  MENTION_NAME_LABEL_SELECTOR,
  MENTION_PLUGIN_LABEL_SELECTOR,
  MENTION_PLUGIN_SUBTITLE_SELECTOR,
  MESSAGE_ACTION_SELECTOR,
  NOTICE_ROW_ID,
  ERROR_ROW_ID,
  WARNING_ROW_ID,
  DIAGNOSTIC_ROW_ID,
  OPERATION_ROW_ID,
  SETUP_ROW_ID,
  ROW_DETAIL_SELECTOR,
  PROTECTED_BESIDES_PRE,
  ONGOING_TITLE_SELECTOR,
  PATH_LABEL_SELECTOR,
  PATH_MARK,
  PATH_TITLE_SELECTOR,
  PHASE_TITLE_IN_GROUP,
  PICKER_BUTTON_NAME_SELECTOR,
  PICKER_ITEM_NAME_SELECTOR,
  PICKER_NAME_SELECTOR,
  PICKER_VALUE_SELECTOR,
  PLAN_REVIEW_CARD_SELECTOR,
  PLAN_REVIEW_TITLE,
  PICKER_COMMIT,
  PLUGIN_AGENTS_PHASE_TITLE_SELECTOR,
  PLUGIN_UI_ATTRIBUTE,
  PLUGIN_WORKFLOW_GROUP,
  PROTECTED_SELECTOR,
  PROJECT_CONTROL_LABEL_SELECTOR,
  PROJECT_CONTROL_NAME_SELECTOR,
  PROJECT_DISPLAY_NAME_SELECTOR,
  PROJECT_NAME_FALLBACKS,
  MAX_STRING_LENGTH,
  SHORT_SHA,
  QUESTION_CARD_SELECTOR,
  QUESTION_FORM_SELECTOR,
  QUESTION_REQUEST_WORDS_SELECTOR,
  QUESTION_SHELL_SELECTOR,
  QUESTION_TAB_LABEL_SELECTOR,
  PROTECTED_BESIDES_QUEUED_ROW,
  REASONING_TITLE_SELECTOR,
  ROW_HEADER_TITLE_SELECTOR,
  STORAGE_COLD_TITLE_SELECTOR,
  STORAGE_TITLE_FALLBACKS,
  SUMMARY_TONE_SELECTOR,
  TASK_ATTACHMENT_TITLE_SELECTOR,
  TASK_VIEWER_SELECTOR,
  TERMINAL_HOST_FALLBACKS,
  TERMINAL_HOST_SELECTOR,
  TIMELINE_THREAD_LINK_SELECTOR,
  TIMELINE_ROW_STATUS_SELECTOR,
  TIMELINE_TITLE_SELECTOR,
  TOOL_ROW_TITLE_SELECTOR,
  WORK_SUMMARY_ROW_ID,
  TRANSLATABLE_ATTRIBUTES,
  TRAILING_PUNCTUATION,
  TRANSLATE_NO,
  TRANSLATE_YES,
  UNCOLLECTED_SELECTOR,
  USAGE_ACCOUNT_NOTE_SELECTOR,
  USAGE_MACHINE_LABEL,
  USAGE_NOTICE_043_SELECTOR,
  USAGE_NOTICE_SELECTOR,
  USAGE_PANEL_ACCOUNT_SELECTOR,
  USAGE_PANEL_PICKER_SELECTOR,
  USAGE_PANEL_SELECTOR,
  USAGE_PANEL_WINDOW_SELECTOR,
  USAGE_PICKER_BUTTON_NAME_SELECTOR,
  USAGE_PICKER_ITEM_NAME_SELECTOR,
  USAGE_PICKER_NAME_SELECTOR,
  USAGE_PROVIDER_TAB_SELECTOR,
  USAGE_SOURCE_BUTTON_NAME_SELECTOR,
  USAGE_SOURCE_LABEL,
  USAGE_STATUS_DOT,
  USAGE_WINDOW_LEFT_SELECTOR,
  USAGE_WINDOW_NAME_SELECTOR,
  USER_CONTENT_SELECTOR,
  WORKFLOW_NAME_SELECTOR,
  WORKFLOW_PROGRESS_WORDS_SELECTOR,
  WORKFLOW_TAB_BUTTON_SELECTOR,
  WORKFLOW_TOGGLE_SELECTOR,
  WORKFLOW_UNPHASED_TITLE,
  normalizeKey,
  questionTabFallback,
  pathComponentLabel,
  resolveValue,
  translateValue,
  type ContextLookup,
  type Resolution,
  type TemplateMatcher,
} from "./translate.js";

/** The hints an element reads in a place that keeps the others as written (`ownHints`). */
type OwnHints = "all" | "title" | null;

/** A message's column, which keeps its hints as written but for its action buttons (`messageAction`, #460). */
const MESSAGE_COLUMN = "[data-message-column]";

/** The protected areas, all and all but a queued message's row (`queuedArea`). */
const PROTECTED_AREAS = { all: PROTECTED_SELECTOR, others: PROTECTED_BESIDES_QUEUED_ROW };

/**
 * Whether a text right inside `element` is in a protected area
 * (`PROTECTED_SELECTOR`): bb's status of a queued message in its row is
 * not (`queuedArea`, #352), unless another protection holds it too.
 */
function inProtectedArea(element: Element): boolean {
  return queuedArea(element, PROTECTED_AREAS);
}

export interface TranslatorStats {
  /** How many text nodes hold translated text right now. */
  readonly textNodes: number;
  /** How many attributes hold translated text right now. */
  readonly attributes: number;
  /** How many unique strings the dictionary does not know (when collecting). */
  readonly missing: number;
}

export interface TranslatorOptions {
  dictionary: Readonly<Record<string, string>>;
  /** Templates with numbers and names, compiled once per language. */
  templates?: TemplateMatcher | null;
  /**
   * The translations of the approval card's detail labels
   * (approval-card.ts), read once per language; without them a detail
   * line whose value is data stays English.
   */
  approvalLabels?: ApprovalLabels | null;
  /**
   * Hints that hold the name their place shows (name-hints.ts): the link
   * over a thread's row, a project's or a machine's group header, its
   * new-thread tooltip and touch sheet, a machine's or a project's row and
   * settings page, a folder's row, a plugin's page. Without them those
   * hints stay English.
   */
  nameHints?: NameHintRules | null;
  /**
   * The texts and hints of a usage window in the sidebar's usage panel
   * (usage-panel.ts): its short name, the time left, and its hints as a
   * whole. Without them those stay English.
   */
  usagePanel?: UsagePanelRules | null;
  /**
   * The short form of a time in the column "Updated" of the GitHub plugin's
   * list (github-list-time.ts, engine.ts `githubListTimeFor`), or `null`
   * for a text it has none of. Without it that column shows the general
   * times.
   */
  githubListTime?: ((english: string) => string | null) | null;
  /** Context entries (dict/<lang>/context.json), compiled once per language. */
  context?: ContextRules | null;
  /** Row entries (dict/<lang>/rows.json), compiled once per language. */
  rows?: RowRules | null;
  /**
   * Window title entries (dict/<lang>/titles.json); `null` leaves the
   * window title alone.
   */
  titles?: TitleRules | null;
  /**
   * Names of third-party plugins, kept English where a label shows that
   * plugin (plugin-names.ts); the same for every language.
   */
  pluginNames?: PluginNameRules | null;
  /**
   * The user's own entries for the language (the user dictionary), which
   * `dictionary` already has on top: they tell the user's entries from the
   * shipped ones. A user entry means "this label, everywhere", so it also
   * translates a hint that holds a name (`nameHint`, `hintName`), where a
   * shipped entry for the whole hint has no say (#191). Without them every
   * entry counts as shipped.
   */
  userEntries?: Readonly<Record<string, string>> | null;
  /**
   * Editor placeholder values to translate through a stylesheet from the
   * start; `EDITOR_PLACEHOLDERS` by default. Other values the editors on
   * the page show get their rules as they appear. An empty list turns the
   * stylesheet off.
   */
  editorPlaceholders?: readonly string[];
  /** Root to observe; `document.body` by default. */
  root?: Element;
  /** Collect strings that are not in the dictionary. */
  collectMissing?: boolean;
  /**
   * A batch of new untranslated strings, at most once per `flushDelayMs`:
   * bb's strings and templates (collector.ts), a template once per name it
   * was seen with.
   */
  onMissing?: (keys: readonly string[]) => void;
  /** Delay before a batch of untranslated strings is sent, ms. */
  flushDelayMs?: number;
  /**
   * What the collection keeps of a string (collection.ts `createCollector`),
   * built when collecting first needs it. Without it, bb's strings and
   * templates less what `dictionary` and `templates` translate.
   */
  collector?: () => Collector;
}

const MISSING_CAP = 2000;
/** The most strings one `onMissing` call hands on: the server's batch limit. */
const MISSING_BATCH = 200;
/** Strings whose collection check is remembered, before the memory starts over. */
const MISSING_CHECKS = 4000;
/** Names a template was counted with: each counts once, up to this many. */
const COUNTED_NAMES = 10_000;
const TOUCHED_PRUNE_THRESHOLD = 4000;

/**
 * A sibling whose text runs longer than this cannot read as a label a
 * context entry compares with; reading it stops there.
 */
const SIBLING_TEXT_LIMIT = MAX_STRING_LENGTH * 4;

/**
 * A row is looked for in the element of the piece that triggers it and in
 * at most two elements above: a timeline row holds its pieces one level
 * above their spans, a dialog sentence in its paragraph.
 */
const ROW_DEPTH = 3;
/**
 * An element with more pieces than this is a list or a page, not a row;
 * the search stops there.
 */
const ROW_PIECES = 16;
/** Text nodes read in one element while looking for a row, spaces included. */
const ROW_NODES = 64;
/** Elements walked through in one element while looking for a row (`rowTextsOf`). */
const ROW_ELEMENTS = 256;
/** A piece longer than this is a value, never a translated slot. */
const ROW_TEXT_LIMIT = MAX_STRING_LENGTH * 4;
/** Texts whose row slots are remembered (`Translator.rowSlots`) before they are forgotten all at once. */
const ROW_SLOT_MEMO = 1024;
/**
 * An element bb renders as one control: a button, a link, or an element
 * with the role of one (ARIA's widgets that hold a single label: an item
 * of a list, a menu or a tree, a tab, a checkbox, a radio, a switch). A
 * row's translated piece in one holds the whole row there
 * (`keepsToControls`, #164).
 */
const CONTROL_ROLES: ReadonlySet<string> = new Set([
  "button",
  "link",
  "option",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "tab",
  "treeitem",
  "checkbox",
  "radio",
  "switch",
]);
const ROW_CONTROL = ["a[href]", "button", ...[...CONTROL_ROLES].map((role) => `[role="${role}"]`)].join(",");
/**
 * A row of bb's sidebar: a thread, or the header of a group (a section, a
 * project, bb's own "Threads"). Its buttons' hints repeat the name the row
 * shows ("Collapse Today section", "Collapse <title> threads").
 */
const SIDEBAR_ROW = "[data-sidebar-rename-row]";
/** No exact keys: a hint that holds a name is translated by templates only. */
const NO_ENTRIES: Readonly<Record<string, string>> = Object.freeze({});
/**
 * Stands in a hint for a name a person or an agent gave while a template
 * translates the hint (`wholeNameTemplate`): a private-use character, in
 * no template's own words and no key.
 */
const NAME_STAND_IN = "\uE000";
/**
 * A thread's row in the sidebar holds its link: empty, its `aria-label`
 * "Open <title>" or "Open <title> (unsubmitted draft)".
 */
const THREAD_LINK = "a[data-sidebar-thread-id]";
/** bb's ThreadTitle: its `title` is the thread's title as the row shows it. */
const THREAD_TITLE = ".bb-thread-title";
/**
 * The split mini-map in a thread's row (bb 0.52 thread-list `$r` in the
 * row's trailing indicator, while the thread is open in a split pane): its
 * `aria-label` "<title> — open in split", with the row's status after "; "
 * where the row has one ("…; Needs input", #273). Read by the `thread`
 * place's name hints only, around the title the row shows.
 */
const THREAD_SPLIT_MAP = '[data-sidebar-thread-trailing-indicator] svg[role="img"]';
/**
 * A recent thread's link on a phone's home screen (bb 0.52 root-compose
 * `Ll`, in `Rl`'s section): its `aria-label` "Open <title>", with bb's
 * status after " — " where the row has one; the title is the text of its
 * `ThreadTitleText` (no `title` there). Read by the `thread` place's name
 * hints only (#375, part 3).
 */
const PHONE_RECENT_THREAD = "section[data-root-compose-mobile-recents] a[aria-label]";
/** A recent thread's title on a phone's home screen, and what it holds (`queueRecentThread`). */
const PHONE_RECENT_TITLE = `${PHONE_RECENT_THREAD} ${THREAD_TITLE}, ${PHONE_RECENT_THREAD} ${THREAD_TITLE} *`;
/** A project variable's row in Settings → Projects (ProjectsSettingsSection `Ce`, `we`) and its value field. */
const VARIABLE_ROW = "div.\\@container\\/variable";
const VARIABLE_VALUE = "div.relative > input[aria-label]";

/**
 * The split mini-map in a sidebar group's header (the same `$r`, while the
 * folded group holds a thread open in a split pane): its `aria-label`
 * "<name> — contains a thread open in split", read by the `group` place's
 * name hints around the name the header shows (`personNamedGroup`).
 */
const GROUP_SPLIT_MAP = 'svg[role="img"][aria-label]';
/**
 * The button that folds a thread's child rows in the sidebar (bb 0.52
 * thread-list's `Ur` in a thread's row): its `aria-label` "Expand <title>
 * threads" or "Collapse <title> threads" holds the thread's title (#154).
 * bb puts it in the span right after the row's link, beside the title.
 * The same component folds a group (in the group's header, no thread link
 * before it); the row's menu ("Thread actions") has no marker; the child
 * threads card's own collapse button is outside the sidebar.
 */
const THREAD_TOGGLE = `${THREAD_LINK} + span > button[data-sidebar-rename-anchor][aria-expanded]`;
/**
 * The toggle of the child threads card above a thread's composer (bb 0.52
 * thread-detail, `uY.childThreads.toggle`): its `aria-label` is "<n> active
 * child threads", or, while a child waits for an answer (the card folded),
 * "<n> active child threads, needs input: <child's title>: <question>"
 * (#270).
 */
const CHILD_THREADS_TOGGLE = "#thread-prompt-banner-child-threads-toggle";
/** The card's body that the toggle unfolds (`uY.childThreads.body`): the list of children, or a child's panel. */
const CHILD_THREADS_BODY = "thread-prompt-banner-child-threads-body";
/** That hint while a child waits: bb's words, then the child's title and question. */
const CHILD_THREADS_WAITING = /^(\d+ active child threads?, needs input: )([\s\S]+)$/;
/** Around a section's header: the section's id, also for a nested section. */
const SECTION_GROUP = "[data-sidebar-section-id]";
/** Around a project's header (organized by project). */
const PROJECT_GROUP = "[data-sidebar-project-id]";
/** bb's own project, named by bb. */
const PERSONAL_PROJECT = "proj_personal";
/**
 * Around a machine's group (organized by machine), its header and threads;
 * bb's own "No machine" has its own key.
 */
const MACHINE_GROUP =
  '[data-sidebar-visibility-group^="machine:"]:not([data-sidebar-visibility-group="machine:no-machine"])';
/** A machine's row in Settings → Machines. */
const MACHINE_ROW = "[data-machine-row]";
/**
 * The sheet of a sidebar group's actions on a touch screen (bb 0.52's thread
 * list, a drawer): its title "<name> actions" is its `aria-labelledby`, the
 * menu under it has the same `aria-label`; a project's sheet links to the
 * project's settings.
 */
const GROUP_SHEET = '[data-persistent-drawer-content][role="dialog"][aria-labelledby]';
const SHEET_PROJECT_LINK = 'a[role="menuitem"][href*="/settings/projects/"]';
/** The name in the header of a project's group in the sidebar (translate.ts keeps it as written). */
const PROJECT_GROUP_NAME = '[data-sidebar-project-id] > [data-sidebar-sticky-group] > [data-sidebar="group-label"] span[title]';
/** Radix's tooltip in its portal: the visible content and, inside, its copy for screen readers. */
const TOOLTIP_CONTENT = "[data-radix-popper-content-wrapper]";
const TOOLTIP = '[role="tooltip"][id]';
/** bb's link to a thread, a file or a person in a text (the only trailing slot of a row, `trailingSiblingRow`). */
const MENTION = "[data-prompt-mention]";
/** A row of the composer's mention menu and its label (`mentionHintName`, `mentionRowHint`). */
const MENTION_ROW = "[data-promptbox-typeahead-menu] button[title]";
const MENTION_ROW_BUTTON = "[data-promptbox-typeahead-menu] button";
const MENTION_ROW_LABEL = ":scope > div > :first-child + span";
/**
 * bb's words before the name in the hint of a mention row, by the row's
 * icon (composer `Wv`): "Project: <name>", "Section: <name>", "Attachment:
 * <name>", and a path's "Folder: <path>" or "Thread storage: <path>" (the
 * path ends in the row's label); each with the heading bb gives the group
 * of that kind (plugin-frontend `w2`, `T2`, `E2`, composer's attachments),
 * where a plugin's provider's group has the provider's label (#303).
 */
const MENTION_HINT_PREFIXES: Readonly<Record<string, readonly (readonly [prefix: string, heading: string])[]>> = {
  Folder: [
    ["Project: ", "Projects"],
    ["Folder: ", "Folder"],
    ["Thread storage: ", "Thread storage"],
  ],
  File: [
    ["Folder: ", "Folder"],
    ["Thread storage: ", "Thread storage"],
  ],
  SectionAdd: [["Section: ", "Sections"]],
  Paperclip: [["Attachment: ", "Attachments"]],
};
/**
 * A group of the composer's typeahead menus (composer `pO`, `gO`): its
 * heading (`qv`, the label in `MENTION_GROUP_HEADING`), then its rows, in
 * a list or, for more than 24 commands, a virtualized list (`mO`) whose
 * rows sit one level deeper.
 */
const MENTION_GROUP = "[data-promptbox-typeahead-menu] .pb-1 > div";
const MENTION_GROUP_HEADING = ":scope > div:first-child > span:first-child > span:first-child";
/**
 * bb's built-in plugins' mention providers (#312): the label bb heads
 * their group with and writes before an item's label in its hint
 * ("Tasks: <label>"), and the icon of their items (plugin-frontend `GA`:
 * the item's own, else the plugin's branding icon): the tasks plugin's
 * items have none and show its ListTodo, the docs plugin's FileText, the
 * GitHub plugin's none and show its Github. A third-party provider's label
 * is its plugin's content, kept as written.
 */
const BUILT_IN_MENTION_PROVIDERS: ReadonlyMap<string, string> = new Map([
  ["Tasks", "ListTodo"],
  ["Docs", "FileText"],
  ["GitHub issues", "Github"],
  ["GitHub pull requests", "Github"],
]);
/** The tasks plugin's provider, whose item's subtitle ends in the task's status (`mentionTaskSubtitle`). */
const TASKS_MENTION_PROVIDER = "Tasks";
/** bb's heading of the commands of origin `builtin` in the commands menu (composer `qc`, "agent-command"). */
const BUILT_IN_COMMANDS_HEADING = "Commands";
/** The command's row's details (`MENTION_COMMAND_DETAIL_SELECTOR`), from the row. */
const MENTION_COMMAND_DETAILS = ":scope > div > :first-child + span.truncate + span.flex";
/** A command's description in its details (`gO`: `max-w-max flex-1 truncate`; the argument hint is `truncate` alone). */
const MENTION_COMMAND_DESCRIPTION = ":scope > span.flex-1";
const MENTION_PATH_PREFIXES: readonly string[] = ["Folder: ", "Thread storage: "];
/**
 * A thread's row in the mention menu: its title after UserRound, the
 * project it trails with, its relation badge (the full word first, then
 * the short one bb shows in a narrow menu), and how bb joins them in the
 * row's hint ("<title> · <project> · <relation>", composer `Wv`).
 */
const MENTION_THREAD_TITLE = ':scope > div > [data-icon="UserRound"]:first-child + .bb-thread-title';
const MENTION_THREAD_PROJECT = `${MENTION_THREAD_TITLE} + span.truncate`;
const MENTION_THREAD_BADGE = ":scope > div > span.ml-auto span.min-w-0";
const MENTION_HINT_SEPARATOR = " \u00b7 ";
/** The actions of a page's header, and the header with its breadcrumb (bb 0.52). */
const PAGE_HEADER_ACTIONS = '[data-testid="page-header-actions"]';
const PAGE_HEADER = '[data-testid="app-page-header-content-row"]';
/** The last crumb of a machine's and of a project's settings page: the name. */
const PAGE_CRUMBS: readonly (readonly ["machine" | "project", string])[] = [
  ["machine", 'li:has(> a[href$="/settings/machines"]) + li > [aria-current="page"]'],
  ["project", 'li:has(> a[href$="/settings/projects"]) + li > [aria-current="page"]'],
];
/** A project's settings page, where its folders are listed by machine. */
const PROJECT_SETTINGS_PATH = /\/settings\/projects\/[^/]+\/?$/;
/** Settings → Plugin marketplaces (bb 0.52 SettingsView). */
const MARKETPLACES_PATH = /\/settings\/marketplaces\/?$/;
/** The marketplace's id after its display name in its row's title line (bb 0.52). */
const MARKETPLACE_ID = "span.font-mono";
/** A settings row, its controls, and the path a folder's row shows under its name. */
const LIST_ITEM = '[role="listitem"]';
const SETTINGS_CONTROL = "[data-settings-control]";
const FOLDER_PATH = "span.font-mono";
/** A project's row in Settings → Projects. */
const PROJECT_ROW = "[data-project-row]";
/**
 * How much of a place's name is read (a project's, a folder's path): all
 * of it. These are single small elements, and a name hint is compared with
 * its entry at any length (unlike a label, `SLOT_TEXT_LENGTH`).
 */
const NAME_TEXT_LENGTH = Number.POSITIVE_INFINITY;
/** The project's name in it: the first text of the row's link, beside the project's icon. */
const PROJECT_ROW_NAME = ':scope > a[href*="/settings/projects/"] > div > div:first-child > svg + span';
/**
 * The handle that drags a row into another place (dnd-kit's sortable): right
 * before a project's row in Settings → Projects ("Reorder <project>"), and
 * the first child of an account's row in the Account Pooler ("Reorder
 * <label>").
 */
const SORT_HANDLE = 'button[aria-roledescription="sortable"]';
/** bb's words before the label of the row a sortable handle moves (`Translator.sortableLabel`). */
const REORDER_HINT = "Reorder ";
/**
 * The controls of a row in a list sorted by dragging, beside its handle or
 * in a wrapper of their own, whose hints name the row's label too (bb 0.52:
 * "Show <label> in sidebar", the checkbox in a `label` of the sidebar's
 * customize lists; "Show <label> in footer", the switch of Settings →
 * Sidebar footer; "Add <label> to footer", the button in a `span` of the
 * footer's more list; "Remove <label> from footer", the button beside a
 * footer icon, #243): relative to the row, the handle's parent.
 */
const SORT_ROW_CONTROLS = ":scope > :is(button, input)[aria-label], :scope > * > :is(button, input)[aria-label]";
/** The footer's own icons in its customize mode (bb 0.52 SidebarFooterCustomize): their label is in a tooltip only. */
const FOOTER_ICON = "button[data-footer-icon]";
/**
 * A machine's name in its row on a project's settings page (the rows of
 * its checkout and its folders nested in it): its link to the machine's
 * settings page.
 */
const CHECKOUT_MACHINE_NAME = ':scope > div:first-child > div > span > a[href*="/settings/machines/"]';
/**
 * The badge after the title of a checkout's row on a project's settings
 * page: bb 0.52 gives a machine's checkout the badge "main" and an extra
 * folder's row none, so it tells the two rows apart ("<machine> checkout
 * actions", "<path> actions").
 */
const CHECKOUT_BADGE = ":scope > div:first-child > div.break-words > span:first-child + span";
/**
 * A plugin's card in the plugin catalog (bb 0.52 ToolsView): the empty
 * button over the card ("Open <plugin> details") is its first child; its
 * second the icon and the name, a tag ("Experimental") right after the
 * name; its footer has the switch ("Enable <plugin>", "Disable <plugin>").
 */
const CATALOG_CARD_OPEN = ':scope > button[aria-label]:first-child:empty';
const CATALOG_CARD_OPEN_SELF = "button[aria-label]:empty";
/**
 * The lists of the catalog's cards (bb 0.52 ToolsView, their scroll areas):
 * the catalog, also beside a plugin's details, the installed plugins, and
 * an author's plugins.
 */
const CATALOG_RESULTS = "#plugins-browse-results,#plugins-installed-results,#plugin-author-results";
const CATALOG_CARD_NAME = ':scope > span:nth-child(2) > span:nth-child(2) > span > span > span:first-child';
/**
 * A row of bb's resource list (a plugin's other plugins by its author, the
 * automations): its middle holds the row's button with the name, the
 * actions follow.
 */
const RESOURCE_ROW = "[data-resource-row]";
/** A section of bb's resource detail page, its heading (`h2`) in its first child. */
const AUTHOR_SECTION = "section[data-resource-detail-section]";
/** The name in the button of a plugin's row ("Open <plugin> details"), a tag right after it. */
const PLUGIN_ROW_NAME = ":scope > span > span:first-child";
/** The roots of bb's built-in plugins whose rows and pages have name hints. */
const ACCOUNT_POOL = '[data-bb-plugin="account-pool"]';
const MCP_GATEWAY = '[data-bb-plugin="bb--mcp-gateway"]';
const AUTOMATIONS = '[data-bb-plugin="automations"]';
const SKILLS = '[data-bb-plugin="bb--skills"]';
/**
 * A skill's card in the skills registry (the skills plugin's resource card
 * of bb 0.52, `skillCardOf`): the empty button over the card first, its
 * title in the span after it, the button that forks the skill in the
 * card's corner (`[data-row-action]`).
 */
const SKILL_CARD_NAME = ":scope > button:first-child + span > span:first-child";
const ROW_ACTION = "[data-row-action]";
/**
 * The words bb 0.52's skills plugin writes into a skill badge's hint after
 * the skill's name (`skillBadgeNames`): "<skill> is BB Official", "… is
 * shared by <providers>", "… is imported from <provider>", "… is included
 * with <plugin> plugin, read by <providers>", "… is included with <plugin>
 * (<provider> plugin)".
 */
const SKILL_BADGE_INCLUDED = " is included with ";
const SKILL_BADGE_SHARED = " is shared by ";
const SKILL_BADGE_WORDS = [" is BB Official", SKILL_BADGE_SHARED, " is imported from ", SKILL_BADGE_INCLUDED];
const SKILL_BADGE_READ_BY = " plugin, read by ";
// bb's words for the plugin's id hold no bracket; the provider's name may.
const SKILL_BADGE_PROVIDER_PLUGIN = /^([^()]+) \(.+ plugin\)$/s;
/** Where a skill's badge stands beside the name it says: its page's heading, its row's name in the library. */
const SKILL_BADGE_NAME = `${SKILLS} h1.truncate, ${SKILLS} [data-resource-row] > span:nth-child(2) > button:first-child > span > span:first-child`;
/**
 * The skills plugin's hints and tooltips around a path or the providers
 * of a skill, the name read from the text after bb's words (`skillTextName`):
 * the path's button on a skill's page ("Copy skill path: <path>", or its
 * link "Open <path> in a new tab"), the "Shared" badge's tooltip ("Read by
 * <providers>") and a disabled menu item's ("Bundled with <provider>").
 */
const SKILL_TEXT_FORMS: readonly (readonly [string, string])[] = [
  ["Copy skill path: ", ""],
  ["Open ", " in a new tab"],
  ["Read by ", ""],
  ["Bundled with ", ""],
];
/** The byline of a skill's card in the registry ("by <source>", `skillCardByline`). */
const SKILL_BYLINE = "by ";
/** The skills plugin's note that a skill's file did not load ("Failed to load <path>.", `skillFileError`). */
const SKILL_FILE_ERROR = ["Failed to load ", "."] as const;
/** The placeholder card of a registry skill while bb forks it ("Loading <skill>", its words for screen readers). */
const SKILL_LOADING = "Loading ";
/** The words before a provider's icon and name in the "Imported" badge's tooltip (`discoveredProvider`). */
const SKILL_DISCOVERED_FROM = "Discovered from";
/** The first-run guide (bb 0.52 OnboardingFirstRun): its plugin step lists catalog cards. */
const ONBOARDING = '[data-testid="onboarding"]';
/** A plugin's settings page (Settings → Plugins → <plugin>, `pluginSettingsSwitch`). */
const isPluginSettingsPath = (path: string): boolean => {
  const segments = path.split("/").filter((segment) => segment.length > 0);
  if (segments.length < 3 || pluginIdOfPath(path) === null) return false;
  try {
    return decodeURIComponent(segments[segments.length - 3]!).toLowerCase() === "settings";
  } catch {
    return false;
  }
};
/**
 * bb 0.52's toast after a marketplace is added (SettingsView): its title
 * "Added <marketplace>" and this description (`marketplaceToastName`).
 */
const MARKETPLACE_ADDED = "Added ";
const MARKETPLACE_ADDED_DESCRIPTION = /^\d+ plugins listed\. Adding a marketplace installs nothing\.$/;
/**
 * The dialog that removes a plugin marketplace (bb 0.52 SettingsView): its
 * title "Remove <marketplace>?" and this description (`marketplaceDialogName`).
 */
const MARKETPLACE_REMOVE = ["Remove ", "?"] as const;
const MARKETPLACE_REMOVE_DESCRIPTION =
  "Its catalog and cached icons are deleted. Plugins installed from it keep running as direct installs and keep checking for updates from their recorded source.";
/**
 * An account's label in its row of the Account Pooler: the first span in
 * the row's button ("Open <label>"), before the email and the plan.
 */
const ACCOUNT_LABEL = ":scope > div:first-child > div:first-child > span:first-child";
/** An MCP connection's name in its row: the first span of the button's second part, above the address. */
const CONNECTION_NAME = ":scope > span:nth-child(2) > span:first-child";
/** An automation's name in its row: the text of the row's button. */
const AUTOMATION_ROW_NAME = ":scope > span:nth-child(2) > button:first-child > span > span:first-child";
/**
 * The longest text of bb's that tells a place of the table (#375,
 * `labelTold`): a sentence beside a label. Longer is no such text.
 */
const TOLD_TEXT_LENGTH = 400;
/** The rows of the table whose label is a text that bb's words beside it tell (`queueToldLabels`). */
const TOLD_TEXT_ROWS: readonly LabelPlace[] = (LABEL_PLACES as readonly LabelPlace[]).filter(
  (row) => row.told !== undefined && row.holds.includes("text"),
);
/**
 * The places of the table whose hints the code of their own place reads
 * again (`queueProviderNotice`: the notice's section, #294, #428), not
 * `queueToldLabels`: their scope ("section[aria-label]") holds bb's
 * toaster and other sections whose texts change often.
 */
const OWN_REREAD_PLACES: ReadonlySet<string> = new Set(["provider-setup"]);
/**
 * The rows whose label is a hint, or the text of a tooltip read in the
 * place of its trigger, that bb's words beside it tell (#375, part 3,
 * `queueToldLabels`).
 */
const TOLD_HINT_ROWS: readonly LabelPlace[] = (LABEL_PLACES as readonly LabelPlace[]).filter(
  (row) => row.told !== undefined && row.holds.some((holder) => holder !== "text") && !OWN_REREAD_PLACES.has(row.place),
);
/** An editor: what a person types, never bb's words that tell a place. */
const EDITABLE = '[contenteditable="true"], [contenteditable=""]';
/** The scopes of each kind of row, one selector each. */
const TOLD_SCOPES = [...new Set(TOLD_TEXT_ROWS.flatMap((row) => toldOf(row).map((told) => told.scope)))].join(",");
const TOLD_HINT_SCOPES = [...new Set(TOLD_HINT_ROWS.flatMap((row) => toldOf(row).map((told) => told.scope)))].join(",");
/** The parts of a selector list, split at its commas outside brackets and parentheses. */
function selectorParts(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < list.length; index += 1) {
    const char = list[index]!;
    if (char === "(" || char === "[") depth += 1;
    else if (char === ")" || char === "]") depth -= 1;
    else if (char === "," && depth === 0) {
      parts.push(list.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(list.slice(start).trim());
  return parts.filter((part) => part.length > 0);
}
/**
 * The told words of the hint rows as elements of the page, each `at` in its
 * scope, and what they hold: a text bb changes in place stands in one of
 * them, or no hint's place changes (`queueToldLabels`; `labelTold` reads an
 * `at` element's whole text).
 */
const TOLD_HINT_WORDS = [
  ...new Set(
    TOLD_HINT_ROWS.flatMap((row) =>
      toldOf(row).flatMap((told) =>
        selectorParts(told.scope).flatMap((scope) =>
          selectorParts(told.at).flatMap((at) => {
            const words = at.startsWith(":scope") ? `${scope}${at.slice(":scope".length)}` : `${scope} ${at}`;
            return [words, `${words} *`];
          }),
        ),
      ),
    ),
  ),
].join(",");
/** bb's icon, the root of one, or the element that labels one (a glyph). */
const GLYPH = '[data-icon], [data-icon-root], [role="img"]';
/** A menu's button while its menu (or, on a touch screen, its sheet) is open. */
const OPEN_MENU_TRIGGER = 'button[aria-haspopup="menu"][aria-expanded="true"]';
/** The developer plugins (#160): their pages and panels, by the plugin bb names on their root. */
const DEVELOPER_PLUGIN_SURFACE = ["plugin-api-docs", "plugin-api-tester", "theme-preview"]
  .map((id) => `[data-bb-plugin="${id}"]`)
  .join(",");
/**
 * The places whose hints all hold the place's name: a hint there that no
 * entry of the place gives with that name stays English, no other entry
 * reads it.
 */
const ONLY_NAME_HINTS: ReadonlySet<NamePlace> = new Set<NamePlace>([
  "terminal",
  "warm-worktrees",
  "usage-machine",
  "checkout",
  "account",
  "connection",
  "skill",
  "automation",
  "csv",
  "marketplace",
  "provider-notice",
  "machine-token",
  "panel-tab",
  "queued-sender",
  "usage-tab",
]);
/**
 * bb 0.52's notice in the compose area about a provider whose CLI it cannot
 * use (root-compose `dl`, #294): a `section` named by the notice's title,
 * around an alert with the title and the description in two `p`s, and the
 * action's button in a wrapper after them. The title is the provider's
 * display name and one of these endings; the description's first text is
 * the verb, the same name, and `PROVIDER_NOTICE_DESCRIPTION`. The place
 * `provider-notice` of the name hints: its hints hold the provider's name.
 */
const PROVIDER_NOTICE_TITLES = [
  { ending: " not installed", verb: "Install" },
  { ending: " update required", verb: "Update" },
] as const;
const PROVIDER_NOTICE_DESCRIPTION = " before starting a thread.";
const PROVIDER_NOTICE = 'section[aria-label] > [role="alert"]';
/** The notice's title and its action's button, from the alert. */
const PROVIDER_NOTICE_OWN_TITLE = ":scope > div:first-child > div > p:first-child";
const PROVIDER_NOTICE_OWN_BUTTON = ":scope > div:nth-child(2):last-child > button";
const PROVIDER_NOTICE_TITLE = `${PROVIDER_NOTICE} > div:first-child > div > p:first-child`;
const PROVIDER_NOTICE_BUTTON = `${PROVIDER_NOTICE} > div:nth-child(2):last-child > button`;
/**
 * The same markup's notice of a machine provider whose plugin needs
 * configuration (root-compose `fo`, #428): its title ends so, and its
 * button is this verb and the provider's name, two texts.
 */
const SETUP_NOTICE_VERB = "Configure ";
const SETUP_NOTICE_TITLE_ENDING = " needs configuration";
/**
 * The end of the `aria-label` bb 0.52's file preview gives a CSV file's
 * table (FilePreview: `${name} CSV preview`), the place `csv` of the name
 * hints: the file's name is the rest of the hint.
 */
const CSV_TABLE_HINT = " CSV preview";
/**
 * bb 0.52's CSV table in its scrolling frame (FilePreview), told from any
 * other table, a plugin's too, by the frame's and the table's classes.
 */
const CSV_TABLE = "div.persistent-scrollbar > table.table-fixed.border-separate.border-spacing-0.font-mono";
/**
 * The warm worktrees of the worktree plugin (Settings → Plugins → Worktree,
 * bb 0.52): the list of projects, each a settings row with its machines'
 * rows (several checkouts) or its folders' rows (one checkout) nested in
 * it, and the folders' rows of a machine nested in the machine's.
 */
const WARM_WORKTREE_PROJECTS = '[data-bb-plugin="environment-git-worktree"] [role="list"][aria-label]';
/**
 * The title of a plugin's settings row (bb's `ft`): the first span in the
 * part of the row's grid that holds it; the row's leading control and its
 * own control hold a button, its description a `div`.
 */
const ROW_TITLE = ":scope > div:first-child > div > span:first-child";
/**
 * A menu bb labels (`aria-labelledby`): Radix's menu, labelled by its
 * button, and on a phone the drawer it opens in, labelled by its heading.
 */
const LABELLED_MENU = '[role="menu"][aria-labelledby],[role="dialog"][aria-labelledby]';
/** What labels such a menu: Radix's button of the menu, a drawer's heading. */
const MENU_LABEL = 'button[aria-haspopup="menu"][id],h2[id]';
/** Where a machine picker's `title` reads "Machine: <name>": its value, or the span of its menu's button. */
const PICKER_TITLE = '[data-option-display],button[aria-haspopup="menu"] > span[title]:first-child';
/**
 * A piece of a row of the MCP gateway's cards in a thread (#419,
 * mcp-gateway app `oi`, its server's `Ot`): the row's label (`dt`), its
 * value and the line under it (the spans of `dd`). Where one is a name or
 * a value of the connection's (`mcpCardShowsName`), it stays as written.
 */
const MCP_CARD_ROW = '[data-bb-plugin="bb--mcp-gateway"] section > dl > div[class~="contents"]';
const MCP_CARD_PIECE = `${MCP_CARD_ROW} > dt, ${MCP_CARD_ROW} > dd > span`;
/**
 * bb's labels of a card's rows (bb 0.52 mcp-gateway server `Ot`'s first
 * argument, the audience picker's `ei`): any other label is a server's
 * name (the import card's row of a server) or one of bb's around a free
 * name (`MCP_CARD_LABEL_SHAPES`).
 */
const MCP_CARD_LABELS: ReadonlySet<string> = new Set([
  "Address",
  "Sign-in",
  "Short name",
  "Protocol",
  "Machine",
  "Name",
  "Key",
  "Headers",
  "Where it exists",
  "Default",
  "This thread",
  "Turn on tools",
  "Used by",
  "Also deleted",
  "Projects",
  "Threads",
]);
/** The import card's title starts so; its one row of bb's is the machine's (the others are servers'). */
const MCP_IMPORT_TITLE = "Import ";
/** The audience picker in a row of a card (`ei`: Radix's radio group in the value's place). */
const MCP_CARD_PICKER = ':scope > dd > [role="radiogroup"]';
const MCP_IMPORT_LABEL = "Machine";
/** bb's labels of a row around a free name: a project's and another thread's switch (the change card). */
const MCP_CARD_LABEL_SHAPES = /^(?:This project \(.+\)|Project .+|Thread .+)$/s;
/** bb's rows whose value is a name of the connection's (a machine's, the old and the new name) and whose line under it lists names (the headers). */
const MCP_CARD_NAMED_VALUES: ReadonlySet<string> = new Set(["Machine", "Name"]);
const MCP_CARD_NAMED_DETAILS: ReadonlySet<string> = new Set(["Headers"]);
/** Where a picker shows the name of what it picks, a machine's or a usage location's (`pickerShowsName`), or a card's row of the MCP gateway a name (#419). */
const PICKER_NAMES = `${PICKER_NAME_SELECTOR},${USAGE_PICKER_NAME_SELECTOR},${MCP_CARD_PIECE}`;
/** The usage panel's picker of a machine or a usage source: the header's one menu button (bb 0.43 to 0.52). */
const USAGE_PANEL_PICKER = USAGE_PANEL_PICKER_SELECTOR;
/** The usage panel's header (bb 0.52's `provider-usage`), right before its tab panel. */
const USAGE_PANEL_HEADER = "[data-provider-usage-header]";
/** What a provider's tab panel's `aria-label` ends with: "<machine> <provider> usage". */
const USAGE_SUFFIX = " usage";
/** bb's own `aria-label` of the tab panel without a machine and a provider. */
const PROVIDER_USAGE = "Provider usage";
/** The name in an item of a usage location's menu, read from the item (`USAGE_PICKER_ITEM_NAME_SELECTOR`). */
const USAGE_ITEM_NAME = [
  ...["Laptop", "Layers"].map((icon) => `:scope > [data-icon="${icon}"]:first-child + span[class~="truncate"]`),
  `:scope > span > ${USAGE_STATUS_DOT} + span[class~="truncate"]`,
].join(",");
/**
 * bb's notices of a machine's state in the usage views, each the words
 * after the machine's name (`usageNotice`).
 */
const USAGE_NOTICE_ENDINGS = [" is offline. Showing last update.", " is offline. Usage will refresh when it reconnects."];
/** The only one bb 0.43 writes (`usageNotice043`). */
const USAGE_NOTICE_043_ENDING = USAGE_NOTICE_ENDINGS[1]!;
/**
 * bb 0.52's titles of the Account Pooler's dialogs around an account's
 * label, each the words before the label and after it: "Remove <label>?",
 * "Sign in again to <label>" (`accountDialogTitle`).
 */
const ACCOUNT_DIALOG_TITLES: readonly (readonly [string, string])[] = [
  ["Remove ", "?"],
  ["Sign in again to ", ""],
];
/** bb's term of the fact the Account Pooler's details dialog writes with a machine after it (`accountLastUsed`). */
const ACCOUNT_LAST_USED = "Last used";
/**
 * The time at the start of the Account Pooler's "Last used" when a machine
 * follows (bb 0.52 `account-pool` `zn`, then " · <machine>"): "just now",
 * "<n> min ago", "<n>h ago", "<n>d ago". None holds " · ", so the first one
 * ends the time, whatever the machine's name holds.
 */
const ACCOUNT_LAST_USED_TIME = /^(?:just now|\d+ min ago|\d+h ago|\d+d ago)(?= · )/;
/**
 * A recent thread's line under its title on a phone's home screen (bb 0.52
 * root-compose `Ll`, `kl`): the project, the thread's environment (its
 * branch, its folder) and how long ago it last needed attention, joined
 * with " · ", as the line's text and its `title` (#451).
 */
const RECENT_THREAD_LINE = "[data-root-compose-mobile-recents] a span[title]";
/** Its text, in the span of its own inside the line. */
const RECENT_THREAD_LINE_TEXT = `${RECENT_THREAD_LINE} > span.min-w-0.truncate`;
/**
 * The time bb writes last in such a line (plugin-frontend `i_`): "just
 * now", "<n>m ago", "<n>h ago", "Yesterday", "<n>d ago", "<n>w ago" (an
 * older day is the browser's date, kept as written), after bb's " · ".
 */
const RECENT_THREAD_TIME = / · (just now|\d+[mhdw] ago|Yesterday)$/;
/** The answer field of the question card or a plugin's question form (#359): its `aria-label` is "<short label> answer". */
const ANSWER_FIELD = inQuestionForms("textarea");
/** After the short label in the answer field's `aria-label`. */
const ANSWER_SUFFIX = " answer";
/**
 * A tab of a thread's panel (bb 0.52 tab-pill, #353): the button that
 * selects it, its label in a span (`truncate`, or `sr-only` for a tab shown
 * as an icon), and the button that closes it, its `aria-label` "Close
 * <label>" (ThreadSecondaryPanel).
 */
const PANEL_TAB_CLOSE = "[data-tab-pill] > button[data-tab-pill-close]";
const PANEL_TAB_LABEL = ':scope > button:not([data-tab-pill-close]) > span:is([class~="truncate"], [class~="sr-only"])';
/**
 * A panel tab's context menu (bb 0.52 ThreadSecondaryPanel `vt`, #359), a
 * portal of its own, its `aria-label` "<label> tab actions"; the tab it is
 * for is the one whose trigger it opened from (`data-state="open"` around
 * the tab).
 */
const TAB_ACTIONS_MENU = '[role="menu"]';
const TAB_ACTIONS_SUFFIX = " tab actions";
const OPEN_TAB_TRIGGER = '[data-state="open"] > [data-tab-pill]';
/** A panel tab's select button. */
const PANEL_TAB_SELECT = "[data-tab-pill] > button:not([data-tab-pill-close])";
/** What ask-user-question and Codex title a request of several questions with (`questionShellByBb`). */
const SEVERAL_QUESTIONS = /^(\d+) questions$/;
/** A Pi extension's request (provider-pi), whose title is the extension's. */
const PI_EXTENSION_REQUEST = "provider-pi/extension-ui";
/** A plugin's question form (`PLUGIN_QUESTION_FORM_SELECTOR`), and the toggle in its shell's header. */
const QUESTION_FORM = "[data-question-form]";
const INTERACTION_SHELL = 'section[data-testid="plugin-interaction-shell"]';
const QUESTION_SHELL_TOGGLE = ":scope > div:first-child > button:first-child";
/** Codex's question (provider-codex), whose short labels are its own "Question <n>". */
const CODEX_QUESTION_REQUEST = "provider-codex/async-question";
/** bb's words before a tab's label in its close button's hint, and before a card's title in its fold button's. */
const CLOSE_LEAD = "Close ";
const COLLAPSE_LEAD = "Collapse ";
/**
 * The sender of a queued message (bb 0.52 QueuedMessagesList, #353): bb's
 * "From", then the thread that sent it as a mention, or bb's own "Agent"
 * in a span; its `title` "From <sender>".
 */
const QUEUED_SENDER = "[data-queued-message-sender]";
const QUEUED_SENDER_LEAD = "From ";
/** bb's own sender of an agent's queued message without a thread (#389). */
const QUEUED_AGENT = "Agent";
/** bb's own words before a plugin's name where a wait is a plugin's hold (`MZ`), no retry's ("held by "). */
const PLUGIN_HOLD = "Held by ";
/** bb's retry cell's sentence after bb restarted (`jZ`), and the start of one after a failed turn. */
const RESUME_SENTENCE = "Resume after bb restarted";
const RETRY_SENTENCE = "Retry failed turn from ";
/** A wait above the queue or a system notice, whose element bb may change in place (#389, #390). */
const QUEUED_CHANGES = `${QUEUED_ANY_WAIT}, ${QUEUED_NOTICE}`;
/** A retry's cell's sentence in its row, whose `title` tells the retry's kind (#390). */
const QUEUED_RETRY_SENTENCE = `${QUEUED_ROW} ${QUEUED_RETRY_CELL}`;
/**
 * The body of a card that folds (bb 0.52 plugin-frontend `p3`, #353): a
 * region named by its toggle, the button that folds it at its end (`m3`,
 * `n3`); the toggle shows the card's title in a span of its own (`n6`).
 */
const CARD_BODY = 'section[role="region"][id][aria-labelledby]';
const CARD_FOLD = 'div[class~="pb-1"] > button[aria-expanded="true"][aria-controls]:only-child';
const CARD_TITLE = ':scope > span[class~="truncate"]';
/** The colour dots before the label button's text in the Tasks plugin's new task dialog (`queueLabelButton`). */
const LABEL_DOTS = 'span[class~="gap-0.5"]:has(> span[class~="size-2"][class~="rounded-full"])';
/**
 * The notice at the end of a thread's timeline while its machine is
 * disconnected (bb 0.52 thread-detail `yG` with `m$`, #353): bb's muted
 * text in red, "<machine> disconnected".
 */
const HOST_NOTICE = 'div[class~="text-destructive"][class~="mt-4"][class~="px-2"]';
const HOST_DISCONNECTED = " disconnected";
/** What bb writes in the notice for a thread without a machine: "Host disconnected", bb's own label. */
const HOST_FALLBACK = "Host";
/**
 * bb's words before an app's, a viewer's or a server's name in a label
 * (#353), each with where the label is the place's: a menu's item (a
 * file's open menu, "Open in <app>", "Open with <viewer>"), the command
 * palette's action (CommandPaletteBody `le`, "Switch to <server>"; a
 * plugin's picker of threads, also a `role="option"`, is none).
 */
const MENU_ITEM_LEADS: readonly (readonly [string, string])[] = [
  ["Open in ", '[role="menuitem"]'],
  ["Open with ", '[role="menuitem"]'],
  ["Switch to ", '[role="option"][data-palette-action-kind]'],
];
/**
 * The background work's card (bb 0.52 thread-detail `cZ`, #353): its single
 * row, its toggle and the row that holds it, a task's row in its list and a
 * script's details below it, the Stop button after a task, and the
 * description a row shows (`BACKGROUND_TASK_SELECTOR`).
 */
const BACKGROUND_TASK_ROW = 'div[class~="min-h-8"][class~="cursor-default"][aria-label]';
const BACKGROUND_TOGGLE = "#thread-background-commands-card-toggle";
const BACKGROUND_TOGGLE_ROW = `div:has(> ${BACKGROUND_TOGGLE})`;
const BACKGROUND_LIST_ROW = '#thread-background-commands-card-body div[class~="gap-1.5"]:has(> span[class~="flex-1"][title])';
const BACKGROUND_DETAILS = '#thread-background-commands-card-body div[class~="ml-5"][aria-label]';
const BACKGROUND_STOP = 'span[class~="whitespace-nowrap"] > button[aria-label]';
const BACKGROUND_DESCRIPTION = 'span[class~="truncate"][title], span[class~="flex-1"][title]';
/**
 * A message's preview in the thread's outline (ThreadOutline `C`), and what
 * bb writes there itself for a message without text (`y`, `v`): bb's
 * labels, translated as such; a message that reads exactly like one is
 * taken for bb's.
 */
const OUTLINE_PREVIEW = '[data-thread-toc] li span[class~="line-clamp-2"]';
const OUTLINE_PREVIEW_FALLBACK = /^(?:Message|Image attachment|File attachment|\d+ attachments)$/;
/**
 * A workflow's card above the composer (#359, bb 0.52 thread-detail `BX`,
 * the workflows plugin's `Pr`): the name in its toggle
 * (`WORKFLOW_TOGGLE_SELECTOR`), the group around the plugin's toggle and
 * its button that opens the run's panel ("Workflow controls: <name>",
 * "Open workflow <name> in side panel"), and the card's body, a region
 * the toggle names, whose fold button says "Collapse workflow <name>".
 */
const WORKFLOW_NAME = ':scope > span[class~="flex-1"] > span[title]:first-child';
const WORKFLOW_GROUP = 'div[role="group"]';
const WORKFLOW_BODY = 'section[role="region"][id][aria-labelledby]';
/** What the workflows plugin titles a run's panel tab without a run's name: bb's label. */
const WORKFLOW_TAB_FALLBACK = "Workflow run";
/** The thread that sent a message, in the thread's outline (ThreadOutline `S`): its `title` "Thread: <title>". */
const OUTLINE_SENDER = '[data-thread-toc] li span[title]:has(> span[class~="truncate"]:last-child)';
/** bb's OptionDisplay and the composer's project button, whose hints may hold a person's project's name (`projectHintName`). */
const PROJECT_DISPLAY = "[data-option-display]";
const PROJECT_CONTROL = "[data-promptbox-project-control]";
/** The value either shows, the project's name or bb's choice. */
const PROJECT_VALUE = ":scope > span > [data-promptbox-full-label]";
/** Where the project button's list holds the person's projects only (`PROJECT_CONTROL_NAME_SELECTOR`). */
const NEW_THREAD_FOOTER = "[data-new-thread-footer]";
/** The items of the project button's open menu (cmdk), each value a project's id or bb's own ("all"), and the one selected now. */
const PROJECT_MENU_ITEM = "[cmdk-item][data-value]";
const PROJECT_MENU_CURRENT = '[cmdk-item][aria-current="true"]';
const PROJECT_MENU_PROJECT = '[cmdk-item][data-value^="proj_"]';
/** The menu's search field (more than five projects). */
const PROJECT_MENU_SEARCH = "input[cmdk-input]";
/**
 * The project button's menu on a phone (bb 0.52, `max-md:pointer-coarse`):
 * a drawer with no `aria-controls` to name it, which stays in the page
 * once closed (`data-state="closed"`) and goes on showing the selection;
 * its group is cmdk's "Project" (the menu's heading, English in
 * `data-value`).
 */
const PROJECT_DRAWER = '[role="dialog"][data-persistent-drawer-content]:has([cmdk-group][data-value="Project"])';
/**
 * What the menu of a project button outside the new thread screen told
 * (`projectFilterByBb`): the menu's id, whether the button was open then,
 * the selected value, and the values of the items under each label. Kept
 * for the button whatever translator reads it (another language, a changed
 * entry): bb changes the selection only through the menu.
 */
const PROJECT_FILTERS = new WeakMap<
  Element,
  { menuId: string | null; open: boolean; selected: string | null; items: ReadonlyMap<string, readonly string[]> }
>();
/** The label of Settings → Archived threads' project filter for every project (its value "all"). */
const ALL_PROJECTS = "All projects";
/**
 * The plain value in the slot of a new tab's terminal machine: bb writes
 * its "Loading…" and "No machines" there, a menu's button never.
 */
const TERMINAL_HOST_DISPLAY = `${TERMINAL_HOST_SELECTOR} > [data-option-display]`;
/** Each question of the question card as the agent wrote it (bb's screen-reader legend). */
const QUESTION_LEGEND = "fieldset > legend";
/** A child thread's card that a parent thread shows in line. */
const INLINE_CARD = 'section[data-presentation="inline"]';
/**
 * The prompt of a child thread that waits for an answer, beside its title
 * where bb shows it without its card (bb 0.52 thread-detail `mY`, #353): in
 * the child threads card's toggle and in the child's row in its list, the
 * title, bb's ": ", then the prompt in a span with its `title`: the
 * agent's question, the provider's reason, a command, or bb's own words
 * for a card without one (`isBbChildPromptOfAnyKind`).
 */
const CHILD_QUESTION = 'span[class~="items-baseline"] > span[class~="whitespace-pre"] + span[title][class~="flex-1"]:last-child';
/** A waiting child's row in the child threads card's list (bb 0.52 thread-detail `pY`): the child's id. */
const CHILD_QUESTION_ROW = "button[data-child-question-row]";
/** The child's id in the address of its title's link beside its card in a parent's panel (`/threads/<id>`). */
const CHILD_THREAD_HREF = /\/threads\/([^/?#]+)/;
/** How many children's confirmed tool prompts a translator keeps (#384), the oldest given up first. */
const CONFIRMED_CHILDREN = 64;
/**
 * bb's own details that stand in an error's body exactly so (#385,
 * `rowDetail`; bb 0.52 server `interruptionFailureMessage`,
 * `LOST_START_DETAIL`, a long title moved there by
 * `buildTimelineErrorDisplay`; Claude Code's details of a result that
 * failed without its own words). Only these exact entries read a body:
 * the provider's detail there may read like a key.
 */
const ERROR_DETAILS: ReadonlySet<string> = new Set([
  "Please retry the thread to continue.",
  "bb will resume the thread shortly.",
  "Provider stopped sending progress while the thread was running",
  "The work in progress could not be carried on. Send a message to continue.",
  "bb lost the answer to the thread start and the machine is not running it. Send a message to try again.",
  "The bb server restarted before the thread started. Send a message to try again.",
  "Machine preservation is interrupting this turn. Its result is not a successful completion. Continue with a new turn after the machine resumes.",
  "Claude Code failed during execution.",
  "Claude Code exceeded the configured budget.",
  "Claude Code exhausted structured output retries.",
  "Claude Code reached the maximum number of turns.",
]);
/**
 * bb's own details that stand in a warning's body exactly so (#394,
 * `rowDetail`; bb 0.52's provider plugins): ACP's stop notices
 * (`stopReasonNotice`) and its turn that ended without a reply (`runTurn`),
 * Claude Code's MCP sign-in and its fallback for a refusal without the
 * model's words, bb harness's compaction it skipped (`requestedEnd`),
 * bb's answer of an error without the person where the cause has no
 * value of the provider's, and why the provider's session was replaced.
 * Only these exact entries read a warning's body; bb's sentences
 * there around a provider's values are `notice-row` entries of the body
 * (name-hints.ts `WARNING_BODY_NOTICES`).
 */
const WARNING_DETAILS: ReadonlySet<string> = new Set([
  "The model reached its maximum output length before finishing this turn.",
  "The agent reached its limit of model requests for a single turn.",
  "The agent reported no error and sent nothing back. If this keeps happening, check that the agent runs and is signed in on the machine that hosts the thread.",
  "Run /mcp in Claude Code on the machine running this thread and sign in, then send a message.",
  "The selected model refused the request and no fallback model was available.",
  "There is nothing to compact yet: the conversation is no longer than what a compaction keeps as it is",
  "The conversation changed before the summary could take its place, so it was left as it is",
  "bb answered the agent with an error because it could not read the answer it received.",
  "bb answered the agent with an error because it withdrew the question: a new prompt started before you answered.",
  // Why the provider's session was replaced and its context lost (the
  // host daemon's warning "Provider session was replaced; provider-side
  // context was lost.", its `reason`): ACP's (`rebuildAgentSession`,
  // `restoreUnrestoredThread`) and Pi's (`reconcileTurnOptions`).
  "The ACP agent exited while idle; its session was rebuilt before continuing.",
  "The ACP agent exited unexpectedly; its session was rebuilt before continuing.",
  "The ACP agent failed during cancellation; its session was rebuilt before continuing.",
  "The ACP agent lost its session; the session was rebuilt before continuing.",
  "Execution settings changed; the ACP session was rebuilt to apply them.",
  "The ACP agent exited while its session was being restored; the session was restored before continuing.",
  "pi's session file was missing, so the conversation continues without its earlier context.",
  "pi's session file is not a valid pi session, so the conversation continues in a new session without its earlier context.",
]);
/**
 * bb's own details that stand in an operation's body exactly so (#394,
 * `rowDetail`; bb 0.52 server): the context clear's
 * (`THREAD_CONTEXT_CLEARED_DETAIL`) and a parent change's
 * (`threadOwnershipChangeMessage`). bb's sentences there around a value
 * are `notice-row` entries of the body (`OPERATION_BODY_NOTICES`).
 */
const OPERATION_DETAILS: ReadonlySet<string> = new Set([
  "New prompts won’t include messages above. Thread history and files are unchanged.",
  "Thread assigned to parent",
  "Thread released from parent",
  "Thread transferred to new parent",
]);
/**
 * bb's steps of a thread's setup that stand on a line of the setup row's
 * body exactly so (#418, `rowDetail`, `setupBodyText`; traced in bb 0.52):
 * the server's own (its first step of a thread whose environment bb
 * prepares, an environment provider's environment before its first step
 * (`Preparing <provider>…`, `Restoring <provider>…`; a machine provider's
 * `Creating <provider>…`), by the built-in providers' names; its failure
 * entry, a stop on request, the project's set-up on a new machine); the
 * host daemon's step of the project's setup script (`.bb-env-setup.sh`);
 * a machine provider's (bb's enrolled machine) and an environment
 * provider's steps (`report.step`: the Modal plugin's, the Worktree
 * plugin's own and those its host reports, which reach the thread through
 * the plugin's server without their time). Only these exact entries read
 * a line; bb's steps around a value are `notice-row` entries of the body
 * (name-hints.ts `SETUP_BODY_NOTICES`).
 */
const SETUP_STEPS: ReadonlySet<string> = new Set([
  "Preparing environment",
  "Creating environment",
  "Preparing Worktree\u2026",
  "Preparing Project checkout\u2026",
  "Preparing Personal folder\u2026",
  "Restoring Worktree\u2026",
  "Restoring Project checkout\u2026",
  "Restoring Personal folder\u2026",
  "Creating Modal Sandbox\u2026",
  "Creating Manual machine setup\u2026",
  "Environment setup failed",
  "Provisioning stopped by user request",
  "Setting up project on machine",
  "Running .bb-env-setup.sh",
  "Preparing machine enrollment",
  "Run the enrollment command shown below",
  "Machine connected",
  "Starting enrolled machine",
  "Bootstrapping machine",
  "Waiting for machine connection",
  "Creating the sandbox\u2026",
  "Restoring the sandbox\u2026",
  "Snapshotting the filesystem\u2026",
  "Setup runs again in the warm worktree after its folders moved",
  "Removing the worktree an earlier attempt left behind",
  "Removed the worktree an earlier attempt left behind",
  "Creating worktree",
  "Created worktree",
]);
/**
 * bb's steps that it writes with their duration after them (server
 * `formatProvisioningTranscriptEntryText`: a completed or failed step with
 * `metadata.durationMs`): the host daemon's end of the setup script, the
 * server's failure and interruption entries, and its line of how long the
 * setup took (`provisioningTerminalDetailLine`, the row's titles). Only
 * these are read with a duration (`SETUP_DURATION`), and these only so
 * but the failure, which bb also writes without one.
 */
const SETUP_TIMED_STEPS: ReadonlySet<string> = new Set([
  ".bb-env-setup.sh finished",
  ".bb-env-setup.sh failed",
  ".bb-env-setup.sh cancelled",
  "Environment setup failed",
  "Environment setup interrupted",
  "Provisioned thread",
  "Provisioning thread failed",
  "Provisioning thread interrupted",
]);
/**
 * bb's steps that it writes after a folder's label ("api: Running
 * .bb-env-setup.sh"): the host daemon's steps of a folder's setup script
 * (`labelledHookProgress`) and the Worktree plugin's host's steps of a
 * folder's worktree (`createFolders` → `prefixProgress`: its fetch, the
 * worktree, the files `.worktreeinclude` names, where it is) and of a
 * folder's branch (the server's `labelledReport` around `nameBranch`: the
 * branch, a worktree an earlier attempt left behind). An entry of the body
 * is named by its English (`SETUP_BODY_NOTICES`).
 */
const SETUP_LABELLED_STEPS: ReadonlySet<string> = new Set([
  "Running .bb-env-setup.sh",
  ".bb-env-setup.sh finished",
  ".bb-env-setup.sh failed",
  ".bb-env-setup.sh cancelled",
  "Removing the worktree an earlier attempt left behind",
  "Removed the worktree an earlier attempt left behind",
  "Creating worktree",
  "Created worktree",
  "Fetching {name}",
  "Fetched {name}",
  "Using the last fetched {name} ({name2}); it may be out of date",
  "Copied {name} file(s) from .worktreeinclude",
  "Worktree at {name}",
  "Created branch {name}",
]);
/**
 * The words of the steps bb writes only after a folder's label: where a
 * folder's worktree is (the workspace's own is "Using folder: …").
 */
const SETUP_LABELLED_ONLY_LEADS: readonly string[] = ["Worktree at "];
/** The words the labelled entries of the body start with (`SETUP_LABELLED_STEPS`, up to the value). */
const SETUP_LABELLED_LEADS: readonly string[] = [...SETUP_LABELLED_STEPS].filter((en) => en.includes("{")).map((en) => en.slice(0, en.indexOf("{")));
/**
 * bb's duration after a step on a line of a setup body
 * (`durationToCompactString`): " (450ms)", " (3s)", " (1m 5s)", " (2h
 * 3m)", kept as written.
 */
const SETUP_DURATION = / \((?:\d+ms|\d+h(?: \d+m)?(?: \d+s)?|\d+m(?: \d+s)?|\d+s)\)$/;
/**
 * A line of a setup body longer than this is the setup's output, never a
 * step (a step with a folder's label, a path and two commits is far
 * shorter).
 */
const SETUP_LINE_LENGTH = MAX_STRING_LENGTH * 2;
/** A row whose body (`ROW_DETAIL_SELECTOR`) is read (`rowDetail`), its exact details and the body its `notice-row` entries read. */
type DetailRow = "error" | "warning" | "operation" | "setup";
const DETAILS: Readonly<Record<DetailRow, { readonly exact: ReadonlySet<string>; readonly notices: NoticeRow | NoticeBody }>> = {
  error: { exact: ERROR_DETAILS, notices: "error" },
  warning: { exact: WARNING_DETAILS, notices: "warning-body" },
  operation: { exact: OPERATION_DETAILS, notices: "operation-body" },
  setup: { exact: SETUP_STEPS, notices: "setup-body" },
};
/** bb's wrapper around a plugin's request (thread-detail `IJ`). */
const PLUGIN_REQUEST = 'div[data-testid="plugin-request-banner"]';
/** A child's card in the box bb adds it in, or in bb's wrapper of a plugin's request added in its place. */
const CHILD_CARD_IN_BOX = `:scope > ${INLINE_CARD}, :scope > ${PLUGIN_REQUEST} > ${INLINE_CARD}`;
/** The prompt beside it, from the panel around both (`CHILD_PROMPT_SELECTOR`). */
const CHILD_PROMPT_IN_PANEL = ":scope > div:first-child > p > a + span:last-child";
/** The pieces of a timeline row read to tell a question's row: the lead, the question, the answer. */
const ROW_PIECES_READ = 3;
/**
 * bb 0.52's status of a work summary's steps after the summary (`yL`'s
 * `summary-status`, summary-status.ts): a wrapper whose one span holds the
 * counts in the font of a decoration (`mL`).
 */
const SUMMARY_STATUS_SELECTOR = 'span[class~="whitespace-pre"]:has(> span[class~="opacity-75"]:only-child)';
/**
 * bb 0.52's status decoration after a timeline row's pieces (`yL`, cases
 * `status` and `summary-status`): a wrapper whose last span is the status
 * (`TIMELINE_ROW_STATUS_SELECTOR`), a single row's duration before it.
 */
/**
 * A system row's error (thread-detail `Ap`, `Mf("error", null, { emphasis })`):
 * bb's word in the destructive colour after the provider's or the server's
 * message.
 */
const SYSTEM_ROW_STATUS = 'span[class~="text-destructive-text"]';
/** The duration before a single row's status word in its decoration (`yL`, case `status`). */
const ROW_DURATION = 'span[class~="tabular-nums"]';
/**
 * bb's labels that a single row with a status shows alone, whose hint "…
 * (error)" is translated (#271): a provider's label of a tool once it ran
 * (`Bf` without a title, `presentation.label.completed`), and an image's
 * generation that failed or was interrupted. Anything else alone before a
 * status (a command's description, `Hf`; a system row's message, `Ap`) is
 * the agent's or the provider's, and its hint stays as written.
 */
const SINGLE_ROW_LABELS: ReadonlySet<string> = new Set([
  ...BB_TOOL_DONE_LABELS,
  "Image generation failed",
  "Interrupted image generation",
]);
const ROW_STATUS_DECORATION =
  'span[class~="whitespace-pre"]:has(> span[class~="font-mono"][class~="ml-px"][class~="opacity-75"]:last-child)';
/** Text read from such a piece: longer than any lead of bb's. */
const ROW_PIECE_TEXT = 64;
/**
 * Text read from a row's piece to tell its `title` (`rowTitleHint`, #451):
 * a piece is one line of the row, which bb cuts on screen, never in the
 * title.
 */
const ROW_TITLE_TEXT = 4000;
/** How far above a text a row's title element may be: a piece, then a link or a file's name in it. */
const ROW_TITLE_DEPTH = 4;
/**
 * A piece of a timeline row that links to a thread, its title as the text
 * (a parent change: "<thread> assigned to <parent>"). bb's lead is never
 * one, so a thread titled "Read" leads no row of the agent's.
 */
const ROW_LINK = "a[href]";
/**
 * A piece of a timeline row that names a file the agent changed: bb 0.52
 * marks only that piece with the timeline's accent ("Permission denied:
 * <file>", "Edited <file>", "Waiting for approval to edit <file>"). Its
 * text is the file's base name, the agent's even where it reads like bb's
 * words ("file changes", which bb shows after "Permission denied:" too).
 */
const ROW_FILE_PIECE = ".text-timeline-accent";
/**
 * Whether `piece` is the lead of a timeline row: the first piece of the
 * row's title (`TIMELINE_TITLE_SELECTOR`), bb's verb before what the agent
 * did, and not a link to a thread (a parent change starts with one).
 */
/**
 * The first pieces of the timeline row `row` (`TIMELINE_TITLE_SELECTOR`),
 * up to `ROW_PIECES_READ`: its children but bb's status decoration after
 * them (`ROW_STATUS_DECORATION`: "error", "3s" "error", "1 error"), which
 * is bb's and no piece, so a provider's label alone with a status ("Read
 * file" "3s error") holds no agent's words (#271).
 */
function rowPieces(row: Element): Element[] {
  const pieces: Element[] = [];
  // Its children as the prototypes have them: one may be a form (`dom`).
  for (const child of dom.children(row)) {
    if (pieces.length === ROW_PIECES_READ) break;
    if (!dom.matches(child, ROW_STATUS_DECORATION)) pieces.push(child);
  }
  return pieces;
}

/**
 * bb 0.52's decorations after a timeline row's pieces (`yL`), none of them
 * a piece (#358): a duration (`tabular-nums`, also the timer of a row that
 * runs), a status (`ROW_STATUS_DECORATION`), a summary's status
 * (`SUMMARY_STATUS_SELECTOR`) and a provider's badge (`self-center`, an
 * icon with its hint).
 */
const ROW_DECORATION = [ROW_STATUS_DECORATION, SUMMARY_STATUS_SELECTOR, ROW_DURATION, 'span[class~="self-center"]'].join(", ");

/**
 * The pieces of the timeline row `row` as the row shows them (#451): each
 * piece's text as it stands (`whole`'s piece as its text, the value bb
 * puts whole in the title), a space between two where bb's space between
 * them still holds one (a row that glues its words, as Chinese and
 * Japanese ones do, empties it: `rows.ts`), an empty piece left out; up to
 * bb's first decoration (`ROW_DECORATION`).
 */
function shownPieces(row: Element, whole: { readonly piece: Element; readonly text: string } | null = null): string {
  let shown = "";
  let space = false;
  // Its children as the prototypes have them: one may be a form (`dom`).
  for (const node of dom.childNodes(row)) {
    if (dom.isText(node)) {
      if (node.data.length > 0) space = true;
      continue;
    }
    if (!dom.isElement(node)) continue;
    if (dom.matches(node, ROW_DECORATION)) break;
    const text = node === whole?.piece ? whole.text : (dom.textContent(node) ?? "");
    if (text.length === 0) continue;
    shown += shown.length > 0 && space ? ` ${text}` : text;
    space = false;
  }
  return shown;
}

/** Whether `piece` is the one piece of the timeline row `row`: its first element, every element after it a decoration. */
function onlyPiece(row: Element, piece: Element): boolean {
  if (dom.firstElementChild(row) !== piece) return false;
  // The siblings as the prototypes have them: one may be a form (`dom`).
  for (let next = dom.nextElementSibling(piece); next !== null; next = dom.nextElementSibling(next)) {
    if (!dom.matches(next, ROW_DECORATION)) return false;
  }
  return true;
}

/** The id of the timeline row that `element` is in (`data-timeline-row-id`, the nearest), or `null`. */
function timelineRowId(element: Element): string | null {
  return dom.maybe.attribute(dom.closest(element, "[data-timeline-row-id]"), "data-timeline-row-id") ?? null;
}

/**
 * The kinds of a timeline row of one piece that no lead of bb's tells
 * (#358, #378, #380, #385), read by exact entries and a place's own entries
 * only, never by another template:
 *
 * - `icon`: a row of an agent's work with a leading icon
 *   (`ICON_ROW_TITLE_SELECTOR`): a command's description, a provider's
 *   label of a tool, bb's own label of an operation;
 * - `summary`: a work summary's row (`WORK_SUMMARY_ROW_ID`, no icon) not
 *   in bb's subtle tone: a bundle's verb alone ("Working"), or, in bb
 *   harness's rollup while its turn runs, the ongoing indicator's label
 *   ("Working...", "Thinking…" or the heading of the agent's reasoning)
 *   or the latest step's own title (a command's description, a provider's
 *   label of a tool or of a plugin's form, "Asking a question"). A closed
 *   step's summary ("Explored 3 files, ran 1 command",
 *   `SUMMARY_TONE_SELECTOR`) keeps its templates, and so does an inactive
 *   bundle's verb in the same subtle colour (`accent: "subtle"`): "Worked"
 *   is bb's either way;
 * - `warning`, `error`: a warning's or an error's row (`NOTICE_ROW_ID`,
 *   `ERROR_ROW_ID`), its one piece bb's words, a provider plugin's or the
 *   provider's own message, also read by the entries of `notice-row` for
 *   that row (`noticeText`);
 * - `diagnostic`: a diagnostic event's row (#385, `DIAGNOSTIC_ROW_ID`):
 *   bb's "Unhandled <provider> event" (a `notice-row` entry of that row)
 *   and "Provider environment resolved";
 * - `operation`: a generic operation's row (#385, `OPERATION_ROW_ID`):
 *   bb's fixed titles, or "<Operation> <status>" that bb builds from an
 *   operation's raw name and status, which a template would read as a
 *   value in a sentence half translated.
 */
type OnePieceRow = "icon" | "summary" | "operation" | NoticeRow;

/** The row whose message the entries of `notice-row` read, of a row of one piece of the kind `kind` (`OnePieceRow`), or `null`. */
function noticeRowOf(kind: OnePieceRow | null): NoticeRow | null {
  return kind === "warning" || kind === "error" || kind === "diagnostic" ? kind : null;
}

/** Which kind of a row of one piece `row`, a span with a `title`, is the title of (`OnePieceRow`), or `null`. */
function onePieceRowOf(row: Element): OnePieceRow | null {
  // Any text's parent's parent with a `title`: it may be a form (`dom`).
  const piece = dom.firstElementChild(row);
  if (piece === null) return null;
  if (dom.matches(row, ICON_ROW_TITLE_SELECTOR)) return onlyPiece(row, piece) ? "icon" : null;
  if (!dom.matches(row, ROW_HEADER_TITLE_SELECTOR) || !onlyPiece(row, piece)) return null;
  const id = timelineRowId(row);
  if (id === null) return null;
  if (NOTICE_ROW_ID.test(id)) return ERROR_ROW_ID.test(id) ? "error" : "warning";
  if (DIAGNOSTIC_ROW_ID.test(id)) return "diagnostic";
  if (OPERATION_ROW_ID.test(id)) return "operation";
  return id.includes(WORK_SUMMARY_ROW_ID) && dom.previousElementSibling(row) === null && !dom.matches(piece, SUMMARY_TONE_SELECTOR)
    ? "summary"
    : null;
}

/**
 * Where `piece`, the first piece of `row`, shows the heading of an agent's
 * reasoning (#358): a reasoning row (`REASONING_TITLE_SELECTOR`) or the
 * ongoing indicator below the timeline (`ONGOING_TITLE_SELECTOR`); `null`
 * anywhere else.
 */
function headingPlace(row: Element, piece: Element): "row" | "ongoing" | null {
  // Any text's parent's parent: it may be a form (`dom`).
  if (dom.firstElementChild(row) !== piece || !dom.hasAttribute(row, "title")) return null;
  if (dom.matches(row, REASONING_TITLE_SELECTOR)) return "row";
  return dom.matches(row, ONGOING_TITLE_SELECTOR) ? "ongoing" : null;
}

function isRowLead(piece: Element): boolean {
  const row = dom.parent(piece);
  return row !== null && dom.firstElementChild(row) === piece && dom.matches(row, TIMELINE_TITLE_SELECTOR) && !dom.matches(piece, ROW_LINK);
}

/**
 * Whether the label of a row of the composer's mention menu trails with a
 * plugin's mention item's subtitle (#303, `MENTION_PLUGIN_SUBTITLE_SELECTOR`),
 * which none of bb's own kinds has: a span after the label, not a path's
 * (`span[dir="rtl"]`).
 */
function pluginSubtitle(label: Element): boolean {
  const next = dom.nextElementSibling(label);
  return next !== null && !dom.hasAttribute(next, "dir");
}

/**
 * Whether the text node `self` in `element` is the word of `markup`, a shape
 * of bb's markup (`CONTEXT_MARKUPS`): only a text node's own element counts,
 * so a hint (an attribute) is in none, and neither is a word in an element
 * beside the shape's. Only the shape an entry names is matched.
 */
function inMarkup(self: Node, element: Element | null, markup: ContextMarkup): boolean {
  if (element === null || self === element || dom.nodeType(self) !== Node.TEXT_NODE) return false;
  const selector = CONTEXT_MARKUP_SELECTORS[markup];
  // Any text's parent: it may be a form (`dom`).
  return selector !== undefined && dom.matches(element, selector);
}

/**
 * Whether the timeline row `row` (`TIMELINE_TITLE_SELECTOR`) shows a
 * thread's title as one of its pieces (`TIMELINE_THREAD_LINK_SELECTOR`):
 * its `title` hint holds the title as well ("<thread> assigned to
 * <parent>"), so the hint stays as bb wrote it.
 */
function linksThread(row: Element): boolean {
  // Its children as the prototypes have them: one may be a form (`dom`).
  for (const piece of dom.children(row)) if (dom.matches(piece, TIMELINE_THREAD_LINK_SELECTOR)) return true;
  return false;
}

/**
 * Whether `element` (`PATH_TITLE_SELECTOR`) is bb's path component or the
 * button around it: the span's text is a path between two left-to-right
 * marks, which no label of bb's is.
 */
function showsPath(element: Element): boolean {
  const path = dom.matches(element, "button") ? dom.firstElementChild(element) : element;
  const text = dom.maybe.textContent(path) ?? "";
  return text.length > 2 && text.startsWith(PATH_MARK) && text.endsWith(PATH_MARK);
}

/** The name in a group's header: bb's truncated label span. */
const GROUP_NAME = "span[title], span.truncate";
/**
 * The most child nodes of an element that holds one of bb's sentences
 * around a name (`NAME_SENTENCES`): its pieces, the spaces between them and
 * an icon. A list with more is read no further.
 */
const SENTENCE_NODES = 2 * NAME_SENTENCE_PIECES + 2;
/** Text in these is never seen, so it is no piece of a sentence. */
const INVISIBLE = "svg,style,script,noscript,template";
/** Edge whitespace of a text: kept around what a slot writes. */
const EDGES = /^(\s*)([\s\S]*?)(\s*)$/;
/** A text that is not whitespace only, found without copying it (a streamed text grows long). */
const NOT_BLANK = /\S/;

/**
 * Whether a UTF-16 code unit is whitespace (`\s`): the ASCII whitespace,
 * the space and the few Unicode spaces above it (a control character, such
 * as a terminal's ESC, is none).
 */
function isSpace(code: number): boolean {
  return (
    (code >= 9 && code <= 13) ||
    code === 32 ||
    code === 0xa0 ||
    code === 0x1680 ||
    (code >= 0x2000 && code <= 0x200a) ||
    code === 0x2028 ||
    code === 0x2029 ||
    code === 0x202f ||
    code === 0x205f ||
    code === 0x3000 ||
    code === 0xfeff
  );
}

/**
 * Whether a text is whitespace only: one that starts or ends with a word,
 * as nearly every text does, is not searched (a message may be long).
 */
function blankText(value: string): boolean {
  const last = value.length - 1;
  if (last < 0) return true;
  if (!isSpace(value.charCodeAt(last)) || !isSpace(value.charCodeAt(0))) return false;
  return !NOT_BLANK.test(value);
}

/**
 * What a row keeps of a text longer than any piece (a message): whether it
 * is blank, no copy of it. Each is longer than a text a row keeps as it is
 * (`ROW_TEXT_LIMIT`), so no text reads as one (a name "\u0000long blank").
 */
const LONG_BLANK = "\u0000".repeat(ROW_TEXT_LIMIT + 1) + "long blank";
const LONG_WORDS = "\u0000".repeat(ROW_TEXT_LIMIT + 1) + "long words";

/** The English of a text as a row keeps it (`LONG_BLANK`, `LONG_WORDS`). */
function rowEnglish(english: string): string {
  if (english.length <= ROW_TEXT_LIMIT) return english;
  return blankText(english) ? LONG_BLANK : LONG_WORDS;
}

/**
 * A place with a name around a hint (`Translator.namePlace`): the names it
 * shows, exactly as bb wrote them (each a name, or the names of a hint with
 * several), and how a name reads there when the place does not show it as
 * written (a built-in plugin's name in the language's words).
 */
interface NamedPlace {
  readonly place: NamePlace;
  readonly names: readonly PlaceNames[];
  readonly shown?: (name: string) => string;
  /**
   * What the hint may hold as an entry's `{label}`, where the place tells
   * it: that value only, or `null` for none (an entry with a label does not
   * hold there); without it any of bb's labels.
   */
  readonly label?: string | null;
  /**
   * The `{label}` is no label of bb's but names bb wrote there (a skill
   * badge's providers, `skillBadgeNames`): kept as written, never read as a
   * key.
   */
  readonly labelAsWritten?: true;
}

/**
 * A row the plugin shows: the text nodes it wrote (translated pieces and
 * emptied spaces) and the fixed pieces it keeps English.
 */
interface RowState {
  readonly written: readonly Text[];
  readonly fixed: readonly Text[];
  /** The element the row was found in: a change of its children re-checks the row. */
  readonly container: Element;
  /**
   * Every text the row was read from (`RowPieces.reads`): when bb changes
   * one of them so that it may make another row, the row is read again
   * (`rowTextChanged`).
   */
  readonly reads: readonly Text[];
  /**
   * The English of each of `reads` when the row was found, and since bb
   * changed one so that the row stands (a timer after it, its command;
   * `Translator.rowTextChanged`): a row bb moves that reads otherwise was
   * changed off the page (`Translator.rowStands`). A long one only as
   * blank or not (`Translator.rowEnglishOf`).
   */
  readonly english: string[];
  /** The entry that matched, and the row's first piece (`Translator.rowStands`). */
  readonly entry: RowEntry;
  readonly first: Text;
  /** The whitespace between its pieces that the row emptied (`Translator.emptiedSpaces`). */
  readonly spaces: readonly Text[];
  /**
   * The texts read from its first piece to its last, the pieces included:
   * any change by bb there but in a fixed piece takes the row apart, in
   * whatever element of the row's it is (#228).
   */
  readonly inside: ReadonlySet<Text>;
  /**
   * Its first translated piece: a row word before it that would take one
   * of its pieces comes first on a first render of the page
   * (`rereadRows`), and a row bb moves is looked for from it
   * (`Translator.rowStands`).
   */
  readonly lead: Text;
  /**
   * Read piece by piece (`RowMatch.pieceWise`): each written piece shows
   * its own label, which may depend on where it is.
   */
  readonly pieceWise: boolean;
}

/**
 * Whether a text of ours that reads as a row's word looks for its row
 * again (`Translator.translateTextNode`), which a text of ours otherwise
 * does not: `"row"`, always (`rereadRows`: bb changed something around it,
 * it may complete its row now); `"moved"`, where bb moved it (it came in a
 * node bb added); `"no"`, never.
 */
type RowLook = "row" | "moved" | "no";

/** A sentence of bb's around a name (`NAME_SENTENCES`) and where a piece is in it. */
interface NameSentence {
  /** The element's text nodes that are not whitespace, in order. */
  readonly texts: readonly Text[];
  /** Per piece: whether it is in a name's place. */
  readonly names: readonly boolean[];
  /** Index of the piece asked about. */
  readonly at: number;
}

/** The pieces of one element, as `RowRules.match` reads them (`Translator.readRow`). */
interface RowRead {
  /** The element the pieces were read from. */
  readonly container: Element;
  readonly nodes: readonly Text[];
  readonly pieces: readonly RowPiece[];
  /**
   * The whitespace-only text nodes before each piece (after the one before
   * it); one in a protected area is never emptied (`applyRow`).
   */
  readonly spaces: readonly (readonly Text[])[];
  /**
   * Every text read, in order: the pieces and all whitespace, also the
   * whitespace in a protected area that is never emptied; not the text of
   * an invisible element (`INVISIBLE`), which is never a piece.
   */
  readonly reads: readonly Text[];
}

/** The pieces of one element around a row word. */
interface RowPieces extends RowRead {
  /** Index of the piece that triggered the search. */
  readonly at: number;
}

/** A row a row word would show (`Translator.searchRow`). */
interface FoundRow {
  readonly found: RowPieces;
  readonly match: RowMatch;
}

/** No rows: a reread with no row bb changed a text of (`Translator.rereadRows`). */
const NO_ROWS: ReadonlySet<RowState> = new Set();

/**
 * Elements bb changed, in order, each with whether bb added or removed a
 * node there (`true`) or only changed a text in it; an element may come
 * more than once. Its arrays keep their room when emptied: a flush
 * allocates nothing for them.
 */
class Touched {
  size = 0;
  private readonly elements: (Element | null)[] = [];
  private readonly kinds: boolean[] = [];

  add(element: Element, structural: boolean): void {
    this.elements[this.size] = element;
    this.kinds[this.size] = structural;
    this.size += 1;
  }

  element(index: number): Element {
    return this.elements[index]!;
  }

  structural(index: number): boolean {
    return this.kinds[index]!;
  }

  clear(): void {
    // Nothing is held for longer than a flush.
    for (let index = 0; index < this.size; index += 1) this.elements[index] = null;
    this.size = 0;
  }
}

/** The texts a row would take (`FoundRow`): its pieces and the whitespace between them. */
function rowTexts({ found, match }: FoundRow): Text[] {
  const count = match.texts.length;
  const texts = found.nodes.slice(match.start, match.start + count);
  for (let index = match.start + 1; index < match.start + count; index += 1) texts.push(...(found.spaces[index] ?? []));
  return texts;
}

/** What the plugin adds to bb's page itself: never read as bb's text. */
const PLUGIN_UI = `[${PLUGIN_UI_ATTRIBUTE}]`;

function isPluginUi(node: Node): boolean {
  // Any node of a walk: it may be a form (`dom`).
  return dom.isElement(node) && dom.matches(node, PLUGIN_UI);
}

/** Elements that are never seen (`INVISIBLE`), by name: a row's walk skips them whole. */
const INVISIBLE_NAMES = new Set(INVISIBLE.split(","));

/**
 * The text nodes a row may read in `element`: bb's, none in what is never
 * seen (an icon of many paths is not walked through) or in the plugin's
 * own elements. `null` when it holds more than a row can: past
 * `ROW_NODES` texts or `ROW_ELEMENTS` elements, so an element with nothing
 * but empty elements in it is not walked through either. The walk takes
 * no filter: a call back for each node would cost more than the walk.
 */
function rowTextsOf(element: Element): Text[] | null {
  const texts: Text[] = [];
  let elements = 0;
  const walker = dom.createTreeWalker(dom.ownerDocument(element)!, element, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();
  while (current !== null) {
    if (dom.isText(current)) {
      if (texts.length === ROW_NODES) return null;
      texts.push(current as Text);
    } else {
      if (++elements > ROW_ELEMENTS) return null;
      // Any element in a row: it may be a form (`dom`).
      const inner = current as Element;
      if (INVISIBLE_NAMES.has(dom.localName(inner)) || dom.hasAttribute(inner, PLUGIN_UI_ATTRIBUTE)) {
        // Past it: its next sibling, or the next sibling of the nearest
        // element above it that has one.
        current = walker.nextSibling();
        while (current === null && walker.parentNode() !== null && walker.currentNode !== element) current = walker.nextSibling();
        continue;
      }
    }
    current = walker.nextNode();
  }
  return texts;
}

/** The text nodes inside `node` that are bb's: the plugin's own elements are left out. */
function bbTextWalker(node: Node): TreeWalker {
  const doc = dom.ownerDocument(node)!;
  if (!dom.isElement(node) || dom.querySelector(node, PLUGIN_UI) === null) {
    return dom.createTreeWalker(doc, node, NodeFilter.SHOW_TEXT);
  }
  return dom.createTreeWalker(doc, node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: (current) =>
      dom.isText(current)
        ? NodeFilter.FILTER_ACCEPT
        : isPluginUi(current)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_SKIP,
  });
}

/** bb's settings section: its English title in an attribute we never touch. */
const SETTINGS_SECTION = "section[data-settings-anchor]";

/**
 * How far above a label a plugin name looks for what shows the plugin: a
 * marketplace card holds its description six levels above the name, a
 * plugin's page five; two more allow for a wrapper bb may add.
 */
const PLUGIN_ITEM_DEPTH = 8;
/** At most this many texts are read around one plugin name, nearest first. */
const PLUGIN_ITEM_TEXTS = 500;
/**
 * bb 0.52's places that show a plugin's name with nothing around it that
 * says whose it is but a caption of bb's (`PLUGIN_CAPTIONS`) or the
 * plugin's id: a toast's title and description, a row of the notification
 * center, a dialog and a catalog entry's icon (the install dialog), the
 * button of a row of the banner of plugins that are not running
 * (`VIEW_DETAILS_FOR` and the name).
 */
const TOAST_TITLE = '[data-testid="app-toast-title"]';
const TOAST_DESCRIPTION = '[data-testid="app-toast-description"]';
const NOTIFICATION_ROW = '[data-testid="notification-row"]';
const DIALOG = '[role="dialog"],[role="alertdialog"]';
const ENTRY_ICON = "[data-catalog-entry-icon-glyph]";
/** The source of a plugin bundled with bb, as its install dialog shows it. */
const BUILTIN_SOURCE = "builtin:";
const VIEW_DETAILS_FOR = "View details for ";
/** A toast's title is three levels above its description; one more allows for a wrapper bb may add. */
const TOAST_TITLE_DEPTH = 4;
/** Longer than a plugin's name or a caption: the element holds more than that. */
const SLOT_TEXT_LENGTH = 200;

/**
 * The HTML `translate` attribute (https://html.spec.whatwg.org/#attr-translate):
 * the nearest element with a valid value decides. "no" turns translation off
 * for the element, its hints and what it holds; "yes" or an empty value turns
 * it back on inside such a subtree; any other value inherits. Values compare
 * ASCII case-insensitively.
 */
export function translationOff(element: Element | null): boolean {
  // Read as the prototypes have it (`dom`): the element with the attribute
  // may be a form.
  let current = element === null ? null : dom.closest(element, "[translate]");
  while (current !== null) {
    const value = dom.attribute(current, "translate") ?? "";
    if (TRANSLATE_NO.test(value)) return true;
    if (TRANSLATE_YES.test(value)) return false;
    const parent = dom.parent(current);
    current = parent === null ? null : dom.closest(parent, "[translate]");
  }
  return false;
}

/**
 * Whether `element` is (or is inside) a developer plugin's own surface
 * (#160, #350): bb's root of a plugin's page or panel names the plugin
 * (`data-bb-plugin`). Their words stay English in every language; a label
 * they share with bb has its exact entry there too, but no template reads
 * a label of theirs ("Running & reacting" as "Running <tool>").
 */
function developerPlugin(element: Element | null): boolean {
  return element !== null && dom.closest(element, DEVELOPER_PLUGIN_SURFACE) !== null;
}

/**
 * `element.closest(selector)`, asked of each ancestor with `matches`: the
 * same element. For the long selector lists (`USER_CONTENT_SELECTOR`,
 * `UNCOLLECTED_SELECTOR`): jsdom's selector engine, which the tests run
 * on, parses a list anew on every `closest` call but keeps it for
 * `matches`, and the parsing grows with the list's length times its
 * spaces.
 */
function closestOf(element: Element, selector: string): Element | null {
  // Each ancestor as the prototypes have it: one may be a form (`dom`).
  return dom.closestByMatches(element, selector);
}

/**
 * Whether `text`, the media viewer's title and medium alike, is bb's name
 * of a viewed or generated image (thread-detail `eH`: "Viewed image:
 * <file>", the file's base name): a path after the lead is a file
 * preview's ("Viewed image: album/photo.png").
 */
function viewedImage(text: string): boolean {
  const lead = MEDIA_VIEWER_LEADS.find((word) => text.startsWith(word));
  return lead !== undefined && !/[\\/]/.test(text.slice(lead.length));
}

/**
 * Whether `element` marks what the window shows: the current page
 * (`aria-current="page"`), or the pressed or selected tab of a toolbar or
 * tab list (the right panel's tabs). A pressed toggle elsewhere, a filter
 * in a form, marks nothing.
 */
function marksShown(element: Element): boolean {
  if (dom.attribute(element, "aria-current") === "page") return true;
  if (dom.attribute(element, "aria-pressed") !== "true" && dom.attribute(element, "aria-selected") !== "true") {
    return false;
  }
  // The parent may be a form (`dom`).
  const parent = dom.parent(element);
  return parent !== null && dom.closest(parent, '[role="toolbar"],[role="tablist"]') !== null;
}

/** A commit's short sha in the Diff tab's picker, before its subject (`COMMIT_SELECTOR`). */
const PICKER_SHA = 'span[class~="font-mono"][class~="text-muted-foreground"]';

/** bb's row of an installed plugin (Plugins → Installed) carries its id. */
const PLUGIN_ROW = "plugin-row-";

/** Whether `element` has a hint the translator reads (`TRANSLATABLE_ATTRIBUTES`). */
function hasTranslatableAttribute(element: Element): boolean {
  // As the prototype has it: a form's control named `hasAttribute` hides the form's.
  for (const attribute of TRANSLATABLE_ATTRIBUTES) if (dom.hasAttribute(element, attribute)) return true;
  return false;
}

/** Translation is off for `element` and nothing inside can turn it back on. */
function translationOffThroughout(element: Element): boolean {
  return translationOff(element) && dom.querySelector(element, "[translate]") === null;
}

/**
 * Whether `element` keeps its text and hints as bb wrote them: it is (or is
 * inside) a name a person gave or an agent's words (`USER_CONTENT_SELECTOR`),
 * or translation is off there (`translate="no"`). A translation of ours
 * found in such a place gets its English back. The translator also lets
 * through the places where bb itself writes its own words there ("Unknown
 * machine", "Question 2"), which only it can read.
 */
export function keptAsWritten(element: Element | null): boolean {
  return element !== null && (closestOf(element, USER_CONTENT_SELECTOR) !== null || translationOff(element));
}

/** The kind of the approval card `card`, read from its body (approval-card.ts). */
function approvalKind(card: Element): ApprovalKind {
  if (dom.querySelector(card, APPROVAL_TOOL_SELECTOR) !== null) return "tool";
  if (dom.querySelector(card, APPROVAL_COMMAND_SELECTOR) !== null) return "command";
  return dom.querySelector(card, "li") !== null ? "lines" : "empty";
}

/**
 * The line of a tool call's ask that names the tool after the provider's
 * headline (bb 0.52 thread-detail `YJ`: "Tool: <tool>"), and the headline's
 * place, which holds the tool itself where the provider gave no headline.
 */
const ASK_TOOL_LINE = ":scope > p";
const ASK_HEADLINE = ':scope > div:first-child > span[class~="font-mono"]';
/** What bb writes before the tool in that line. */
const ASK_TOOL_LEAD = "Tool: ";
/** The words before a tool's name in the label a provider builds from it while the tool runs (#358). */
const RUNNING_TOOL = "Running ";

export class Translator {
  private readonly dictionary: Readonly<Record<string, string>>;
  private readonly templates: TemplateMatcher | null;
  private readonly approvalLabels: ApprovalLabels | null;
  private readonly nameHints: NameHintRules | null;
  private readonly usagePanel: UsagePanelRules | null;
  private readonly githubListTime: ((english: string) => string | null) | null;
  private readonly context: ContextRules | null;
  private readonly titles: TitleRules | null;
  private readonly rows: RowRules | null;
  private readonly pluginNames: PluginNameRules | null;
  private readonly userEntries: Readonly<Record<string, string>> | null;
  private readonly editorPlaceholders: readonly string[];
  /** The name hints of `notice-row` (#380), read from the language's entries once a page shows a warning or an error. */
  private noticeEntries: readonly NameHintEntry[] | undefined;
  /** Values found in an editor on the page that have a rule. */
  private readonly foundPlaceholders: string[] = [];
  /** The values with a rule: the list and those found. */
  private readonly placeholderRules: Set<string>;
  /** Values found that nothing translates, so as not to look them up again. */
  private placeholderMisses = new Set<string>();
  private readonly root: Element;
  private readonly onMissing: ((keys: readonly string[]) => void) | undefined;
  private readonly flushDelayMs: number;

  private collectMissing: boolean;
  private enabled = false;
  private removePlaceholderStyle: (() => void) | null = null;
  /** Takes out the layout rules for longer labels (layout-style.ts). */
  private removeLayoutStyle: (() => void) | null = null;
  private observer: MutationObserver | null = null;
  private titleTranslator: TitleTranslator | null = null;

  /** What we wrote ourselves: guards against reprocessing and loops. */
  private readonly writtenText = new WeakMap<Text, string>();
  private readonly originalText = new WeakMap<Text, string>();
  private readonly touchedText = new Set<Text>();
  /**
   * The texts we wrote as a detail line of the approval card, by their
   * label only: out of the card, such a line is looked at again.
   */
  private readonly approvalWritten = new WeakSet<Text>();
  /** The row each piece of a translated row belongs to; replaced on revert. */
  private rowOf = new WeakMap<Text, RowState>();
  /** The rows found in an element; replaced on revert. */
  private rowsIn = new WeakMap<Element, Set<RowState>>();
  /** Rows bb changed since the last flush: a text they were read from (`rowTextChanged`). */
  private staleRows = new Set<RowState>();
  /** The rows read from each text (`RowState.reads`); replaced on revert. */
  private rowReads = new WeakMap<Text, Set<RowState>>();
  /**
   * The elements a row word looked through for its row and found none in
   * (`translateRow`), or found one that a row read before it holds a piece
   * of (`holderBefore`): when bb changes something under one of them (#227),
   * or that row is taken apart below or around one (#250), the row words
   * there look again (`rereadRows`). Replaced on revert.
   */
  private rowWaits = new WeakSet<Element>();
  /**
   * The lead of each timeline row as it was read (`pieceEnglish`), which
   * tells the row's other pieces an agent's words or bb's: one bb changes
   * has them read again (`releaseAgentPieces`, #249). Replaced on revert.
   */
  private rowLeads = new WeakMap<Element, string>();
  /** The elements `waitsAbove` walked through for the records `receive` reads, and whether one waits there or above. */
  private waitsSeen = new Map<Element, boolean>();
  /**
   * Elements bb changed since the last flush, for the rows (`rereadRows`),
   * and the same kept empty for the next one (a flush allocates nothing
   * for them).
   */
  private touched = new Touched();
  private spareTouched = new Touched();
  /** Nodes bb added since the last flush: a text of ours in one moved (`RowLook`). */
  private added = new Set<Node>();
  /** The translated slots each text fits (`rowSlots`), forgotten all at once when it grows. */
  private rowSlotMemo = new Map<string, string>();
  /**
   * The elements read for rows in the current pass (`rowPieces`), and
   * whether each text there is a locked piece (`lockedPiece`): the plugin
   * writes only texts, so a pass reads each once.
   */
  private readonly rowReadCache = new Map<Element, RowRead | null>();
  private readonly rowLocks = new Map<Text, boolean>();
  /** The kinds of the timeline's rows of one piece this pass read (`onePieceRow`), by their title. */
  private readonly onePieceRows = new Map<Element, OnePieceRow | null>();
  /** The translations of the warnings', errors' and diagnostic events' messages this pass read (`noticeText`), by row and message. */
  private readonly noticeReads = new Map<string, string | null>();
  /**
   * The elements whose `title` a timeline row of one piece read
   * (`onePieceRowHint`), or that a row's pieces as shown read
   * (`rowTitleHint`, #451): bb may move such a title elsewhere, where it is
   * read again (a `notice-row` entry is no name hint `fits` knows).
   */
  private readonly rowHinted = new WeakSet<Element>();
  /**
   * The timeline rows whose pieces a write of ours changed since their
   * `title` was read (`noteRowTitle`): read again once the walk or the
   * flush is done (`rereadRowTitles`), as the title says what the pieces
   * show (`rowTitleHint`, #451).
   */
  private readonly rowTitlesDue = new Set<Element>();
  /**
   * Whether the titles of the drawers on the page are to be read again once
   * the walk or the flush is done (`rereadDrawerTitles`, #451): a menu's
   * button opened, closed or came while a drawer is open, or its hint of
   * ours changed; a drawer's title says what its open button says
   * (`openTriggerHint`).
   */
  private drawersDue = false;
  /** Whether a drawer is on the page, read once a batch of bb's changes (`drawerOpen`); `null` before. */
  private drawerSeen: boolean | null = null;
  /** The tools the asks of the approval cards this pass read name (`askedTool`), by card. */
  private readonly askedTools = new Map<Element, string | null>();
  /**
   * The prompts beside a child's card in a parent's panel that the card
   * showed to be the tool's running label (#384, "Running <tool>" for the
   * tool its ask names, `noteChildToolPrompt`), by the child's id: the
   * child's row in the child threads card's list and the folded card's
   * toggle, which show the prompt without its card, read the same prompt
   * so (`childToolName`). Kept while this translator runs.
   */
  private readonly confirmedToolPrompts = new Map<string, Set<string>>();
  /** Whether each text longer than a piece that a row read in the current pass is whitespace only (`rowBlank`). */
  private readonly longBlank = new Map<Text, boolean>();
  /** Whose words each group of the mention menu read in the current pass holds (`mentionGroupProvider`). */
  private readonly mentionGroups = new Map<Element, string | null>();
  /** Whether each group of the mention menu read in the current pass holds bb's own kind's rows only (`mentionKindGroup`). */
  private readonly mentionKindGroups = new Map<Element, boolean>();
  /**
   * Row words that looked for their row in the current pass and found none
   * (`translateRow`). A second look (a row word `rereadRows` read that is
   * queued too) would find none either while the page holds still;
   * forgotten when a row is taken apart, which frees its pieces, and when
   * bb changes the page in the middle of the pass (`receive`).
   */
  private readonly rowMisses = new Set<Text>();
  /** Whether each row bb moved stands, read once per pass (`rowStands`). */
  private readonly rowsStanding = new Map<RowState, boolean>();
  /**
   * Bumped by every change of the page that may change what a selector
   * matches or what bb's words around a name read (#402): a hint written
   * (ours, given back, or a custom element's answer to it), a text of ours
   * that turns empty or stops being empty (`:empty`), a stylesheet of ours,
   * and bb's changes taken in (`receive`). What `clearOfNames` knows holds
   * while it stays the same.
   */
  private pageEpoch = 0;
  /** How deep `translateSubtree` runs: only there is `clearOfNames` read and written. */
  private walkDepth = 0;
  /**
   * Elements known, in a walk of `translateSubtree`, not to be nor be
   * inside a name a person gave (`inPersonsName` false), with the
   * `pageEpoch` that was known at (#402). The walk knows it for each
   * element it takes in whose parent it knew it for, and a full look knows
   * it for the element and its ancestors, so a text or a hint the walk
   * reaches asks no selector of its ancestors again. Forgotten when the
   * walk ends: bb may change the page before the next one in ways the
   * observer does not report (a class).
   */
  private readonly clearOfNames = new Map<Element, number>();

  private readonly writtenAttributes = new WeakMap<
    Element,
    Map<string, string>
  >();
  private readonly originalAttributes = new WeakMap<
    Element,
    Map<string, string | null>
  >();
  private readonly touchedAttributes = new Set<Element>();

  private readonly missing = new Map<string, number>();
  private pendingMissing: string[] = [];
  private collector: Collector | null = null;
  private readonly createCollector: (() => Collector) | undefined;
  /** A raw string, and what is collected of it (`null`: nothing). */
  private readonly missingChecks = new Map<string, string | null>();
  /** The names a template was sent for, each once ("Collapse Acme section"). */
  private readonly countedNames = new Set<string>();
  private missingTimer: ReturnType<typeof setTimeout> | null = null;

  private queue = new Set<Node>();
  /** Texts a name hint translated (a tooltip, a sheet's title): read again wherever they go. */
  private readonly placedTexts = new WeakSet<Text>();
  /**
   * The texts of bb's words in a queued message's row or wait, the ones
   * read as labels too (#352, #389, #390): looked at again wherever bb
   * moves them or changes what tells them (a retry's cell, an icon).
   */
  private readonly queuedTexts = new WeakSet<Text>();
  /** The system notices whose `title` the plugin read (#389): moved out of one, it is read again. */
  private readonly noticeHinted = new WeakSet<Element>();
  /**
   * Texts that read a time the GitHub plugin's column "Updated" shortens,
   * wherever they are (`listTime`): one bb moves into the column or out of
   * it is read again for where it is now.
   */
  private readonly listTimeTexts = new WeakSet<Text>();
  /** The hints of usage window buttons the panel decided (`usageHint`): looked at again wherever bb moves them. */
  private readonly usageHinted = new WeakMap<Element, Set<string>>();

  /**
   * `childTexts` of the current pass. Within a pass only the plugin writes,
   * and a write keeps the original, so the texts hold; the next pass starts
   * empty.
   */
  private readonly childTextCache = new Map<Element, readonly (readonly [ChildNode, string | null])[]>();
  private flushHandle: number | null = null;

  constructor(options: TranslatorOptions) {
    this.dictionary = options.dictionary;
    this.templates = options.templates ?? null;
    this.approvalLabels = options.approvalLabels ?? null;
    this.nameHints = options.nameHints ?? null;
    this.usagePanel = options.usagePanel ?? null;
    this.githubListTime = options.githubListTime ?? null;
    this.createCollector = options.collector;
    this.context = options.context ?? null;
    this.titles = options.titles ?? null;
    this.rows = options.rows ?? null;
    this.pluginNames = options.pluginNames ?? null;
    const userEntries = options.userEntries ?? null;
    this.userEntries = userEntries !== null && Object.keys(userEntries).length > 0 ? userEntries : null;
    this.editorPlaceholders = options.editorPlaceholders ?? EDITOR_PLACEHOLDERS;
    this.placeholderRules = new Set(this.editorPlaceholders);
    this.root = options.root ?? dom.body(document);
    this.collectMissing = options.collectMissing ?? false;
    this.onMissing = options.onMissing;
    this.flushDelayMs = options.flushDelayMs ?? 2000;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  stats(): TranslatorStats {
    let attributes = 0;
    for (const element of this.touchedAttributes) {
      attributes += this.writtenAttributes.get(element)?.size ?? 0;
    }
    return {
      textNodes: this.touchedText.size,
      attributes,
      missing: this.missing.size,
    };
  }

  setCollectMissing(collect: boolean): void {
    this.collectMissing = collect;
  }

  /** Turns translation on: one pass over the document plus observation. */
  start(): void {
    if (this.enabled) return;
    this.enabled = true;
    this.installPlaceholderStyle();
    this.removeLayoutStyle?.();
    this.removeLayoutStyle = installLayoutStyle(dom.ownerDocument(this.root));
    if (this.titles !== null) {
      // The title follows the rules of the page's text: translate="no" and
      // the protected areas keep it as bb wrote it.
      this.titleTranslator = new TitleTranslator(
        dom.ownerDocument(this.root),
        this.titles,
        (title) => translationOff(title) || dom.closest(title, PROTECTED_SELECTOR) !== null,
      );
      this.titleTranslator.start();
    }
    // Up before the first pass: what a write of ours sets off there (a
    // custom element's callback) is taken in as in a flush (`settleWrite`).
    this.observer = new MutationObserver((records) => {
      if (!this.enabled) return;
      this.receive(records);
    });
    this.observer.observe(this.root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      // `aria-describedby`: a button names its open tooltip (`tooltipHint`);
      // the old value names the tooltip it no longer does.
      // `aria-labelledby`: a menu names its label (`machineInPicker`).
      // `aria-expanded`: a machine group's menu opens its touch sheet
      // (`openMachineSheetName`).
      // `data-icon`: bb's Icon turns into another in place, which tells a
      // person's project from bb's choice in the project button
      // (`projectHintName`).
      // `href`, `role`: an element turns into a control or no longer is
      // one, which rows keep to (`keepsToControls`, #164).
      // `data-queued-message-failed`: a queued message's wait turns into a
      // failed turn's or back, its status maybe the same text (#352).
      // `data-prompt-mention`: a link turns into a mention or back, which
      // the "Sent to" row keeps to (`trailingSiblingRow`, #248).
      attributeFilter: [
        ...TRANSLATABLE_ATTRIBUTES,
        "aria-describedby",
        "aria-labelledby",
        "aria-expanded",
        "data-icon",
        "data-queued-message-failed",
        "data-prompt-mention",
        "href",
        "role",
      ],
      attributeOldValue: true,
      // A text that turns from whitespace into words or back changes which
      // texts are a row's pieces (`rowTextChanged`).
      characterDataOldValue: true,
    });
    try {
      // Nothing on the page is ours yet: the protected areas need no look.
      this.translateSubtree(this.root, false);
    } finally {
      this.endPass();
    }
    this.flushMissingSoon();
  }

  /**
   * Takes bb's changes: what they touched is looked at in the next flush.
   * The records of the plugin's own writes never get here (each write takes
   * its own off the observer, `settleWrite`), so every record is someone
   * else's.
   */
  private receive(records: readonly MutationRecord[]): void {
    // bb changed the page, maybe in the middle of a pass (a custom
    // element's callback on a hint the plugin wrote): what the pass read of
    // it for the rows is read again, and what a walk knew of names
    // (`clearOfNames`).
    this.pageEpoch += 1;
    this.drawerSeen = null;
    if (this.rowReadCache.size > 0) this.rowReadCache.clear();
    if (this.rowLocks.size > 0) this.rowLocks.clear();
    if (this.onePieceRows.size > 0) this.onePieceRows.clear();
    if (this.noticeReads.size > 0) this.noticeReads.clear();
    if (this.askedTools.size > 0) this.askedTools.clear();
    if (this.longBlank.size > 0) this.longBlank.clear();
    if (this.rowMisses.size > 0) this.rowMisses.clear();
    if (this.rowsStanding.size > 0) this.rowsStanding.clear();
    // So is whose words a group of the mention menu holds (#312).
    if (this.mentionGroups.size > 0) this.mentionGroups.clear();
    if (this.mentionKindGroups.size > 0) this.mentionKindGroups.clear();
    if (this.rows !== null) {
      // Before our pairs are forgotten: a text of ours stood for its English.
      // A text bb changes several times in one batch (a message it
      // streams, also by turns with another) is read once: what it read
      // before its first change against what it reads now.
      let last: Node | null = null;
      let seen: Set<Node> | null = null;
      for (const record of records) {
        const target = record.target;
        if (record.type !== "characterData" || target === last) continue;
        if (last !== null) {
          seen ??= new Set([last]);
          if (seen.has(target)) {
            last = target;
            continue;
          }
          seen.add(target);
        }
        last = target;
        try {
          this.rowTextChanged(target as Text, record, seen !== null);
        } catch (error) {
          this.survive(error, target);
        }
      }
      if (this.waitsSeen.size > 0) this.waitsSeen.clear();
    }
    this.forgetOverwritten(records);
    const places = this.nameHints === null ? null : new NamedPlaces(this.root);
    // Each record on its own: what goes wrong for one on a page with a form
    // whose controls hide its members ends with it (`survive`).
    for (const record of records) try {
      if (record.type === "characterData") {
        this.queue.add(record.target);
        // A timeline row's piece bb changed: its `title` is read again (#451).
        this.noteRowTitle(record.target);
        this.queueMentionRow(record.target);
        places?.touched(record.target);
        this.queueMachineCheckbox(record.target);
        this.queueUsagePanel(record.target);
        if (places !== null) this.queueProviderNotice(record.target);
        if (places !== null) this.queueRecentThread(record.target);
        if (places !== null) this.queueToldTitle(record.target);
        if (places !== null) this.queueToldLabels(record.target, places);
        if (places !== null) this.queueToolCard(record.target);
        this.queueChildToggle(record.target);
      } else if (record.type === "attributes") {
        if (record.attributeName === "aria-describedby") {
          places?.linked(record.target, record.oldValue);
          // A dialog described by another text: its title may name a
          // marketplace there or no longer (#246).
          if (places !== null && dom.matches(record.target as Element, DIALOG)) this.queueDialogTitle(record.target as Element, null);
          continue;
        }
        // A menu labelled now, or by another label: its items are read
        // again (a machine's name in a menu labelled "Machine").
        if (record.attributeName === "aria-labelledby") {
          if (dom.matches(record.target as Element, '[role="menu"],[role="dialog"]')) this.queue.add(record.target);
          // A dialog titled by another heading, or by none now: the old and
          // the new titles may name a marketplace there or no longer (#246).
          if (places !== null && dom.matches(record.target as Element, DIALOG)) {
            this.queueDialogTitle(record.target as Element, null, record.oldValue);
          }
          continue;
        }
        // bb's Icon turned into another: in the composer's project button
        // its hint is read again (Folder for a person's project named "No
        // project", FolderMinus for bb's choice, the same hint), and a row
        // of the mention menu whole (its icon tells which label is a name
        // there), nowhere else.
        if (record.attributeName === "data-icon") {
          const target = record.target as Element;
          const control = dom.closest(target, PROJECT_CONTROL);
          if (control !== null) this.queue.add(control);
          else if (!this.queueIconRow(target)) this.queueMentionRow(target);
          const parent = dom.parent(target);
          this.queueQueuedWait(parent);
          // Above the queue a retry's wait is told by its icon (#390), and a
          // system notice's kind anywhere (#389).
          if (parent !== null && dom.matches(parent, QUEUED_CHANGES)) this.queue.add(parent);
          if (places !== null) this.queueGlyphRow(target);
          continue;
        }
        // A link turned into a mention or back (#248): a row that ends in
        // a mention takes it as its last slot only so ("Sent to" + a
        // thread, `trailingSiblingRow`), and a mention's text is bb's
        // markup of a name, kept as written. The rows around it are read
        // again, as where bb added or removed a node there, and its texts.
        // Another value of the attribute changes nothing.
        if (record.attributeName === "data-prompt-mention") {
          const target = record.target as Element;
          if ((record.oldValue !== null) !== dom.hasAttribute(target, "data-prompt-mention")) {
            this.queue.add(target);
            this.touch(target, true);
          }
          continue;
        }
        // A link got or lost its address, an element a control's role: the
        // rows around it are read again, as where bb added or removed a
        // node there (#164). Another address or role changes nothing.
        if (record.attributeName === "href" || record.attributeName === "role") {
          const target = record.target as Element;
          if (controlChanged(target, record.attributeName, record.oldValue)) this.touch(target, true);
          continue;
        }
        // A machine group's menu opened: the touch sheet it opens is
        // titled by it (`openMachineSheetName`), whichever bb showed first.
        if (record.attributeName === "aria-expanded") {
          const target = record.target as Element;
          // The project button's menu opened or closed: what its labels
          // show is read again (`projectFilterByBb`). A menu that opened
          // and closed since the last reading may have changed the
          // selection: it counts as open until read.
          if (dom.matches(target, PROJECT_CONTROL)) {
            const filter = PROJECT_FILTERS.get(target);
            if (filter !== undefined) filter.open = true;
            this.queue.add(target);
          }
          // Any menu's button opened or closed: a phone's drawer says what
          // the one open button says (#451, `openTriggerHint`).
          if (places !== null && dom.matches(target, 'button[aria-haspopup="menu"]')) this.drawersDue = true;
          continue;
        }
        this.queue.add(record.target);
        if (record.attributeName === "title") {
          this.queueThreadLink(record.target);
          // A mention row's hint tells whose its group's words are (#312).
          // Also one that lost its hint, no `button[title]` any more.
          if (dom.matches(record.target as Element, MENTION_ROW_BUTTON)) this.queueMentionRow(record.target);
          // A retry's cell's sentence tells its wait's kind (#390).
          if (dom.matches(record.target as Element, QUEUED_RETRY_SENTENCE)) this.queueQueuedWait(record.target as Element);
        }
        this.queueUsagePanel(record.target);
        // A sortable row's handle names another label now: the row's
        // controls read their label through it (#243).
        if (places !== null && record.attributeName === "aria-label") this.queueSortRowControls(record.target as Element, true);
        // A variable's row named again (its Show and Remove buttons): its
        // value field reads the name field, bb's fallback or a name (#375).
        if (places !== null && record.attributeName === "aria-label") this.queueVariableValue(record.target as Element);
        // A provider's notice named again: its title and button read the
        // section's notice (#294).
        if (places !== null && record.attributeName === "aria-label" && dom.localName(record.target as Element) === "section") {
          this.queueProviderNotice(record.target, true);
        }
        // A changed file's state icon named another state: its button's
        // `title` is told by it (#457, `changedFileTitle`).
        if (record.attributeName === "aria-label") this.queueChangedFile(record.target as Element);
        // A machine group's name (`title`) or open menu button's hint
        // changed: a touch sheet it titles is read again.
        if (places !== null && !places.groups && dom.matches(record.target as Element, MACHINE_SHEET_NAMERS)) places.groups = true;
        // So does an open menu's button that names another (#451).
        if (places !== null && record.attributeName === "aria-label" && dom.matches(record.target as Element, OPEN_MENU_TRIGGER)) {
          this.drawersDue = true;
        }
      } else {
        // A phone's recent thread whose title bb changed in place (#375, part 3).
        if (places !== null) this.queueRecentThread(record.target);
        // A timeline row's piece bb changed: its `title` is read again (#451).
        this.noteRowTitle(record.target);
        for (const added of record.addedNodes) {
          this.queue.add(added);
          // An open menu's button came while a drawer is open (#451).
          if (places !== null && !this.drawersDue && dom.isElement(added) && this.drawerOpen()) {
            if (dom.matches(added, OPEN_MENU_TRIGGER) || dom.querySelector(added, OPEN_MENU_TRIGGER) !== null) this.drawersDue = true;
          }
          if (this.rows !== null) this.added.add(added);
          this.queueThreadLink(added);
          places?.touched(added, true);
          this.queueLabelledMenus(added);
          this.queueUsagePanel(added, true);
          if (places !== null) this.queueProviderNotice(added, true);
          if (places !== null) this.queueToldLabels(added, places);
          // A timeline row's leading icon bb added beside its title (#358).
          if (dom.isElement(added)) this.queueIconRow(added as Element);
          // A schedule's glyph bb drew anew (#375).
          if (places !== null && dom.isElement(added) && dom.matches(added, GLYPH)) this.queueGlyphRow(added);
          // A tool card's ask bb put in place of another (#379).
          if (places !== null && dom.isElement(added) && dom.matches(added, APPROVAL_TOOL_SELECTOR)) {
            this.queueToolCard(added);
          }
        }
        // An open menu's button went: another may be the one open now (#451).
        if (places !== null && !this.drawersDue && record.removedNodes.length > 0 && this.drawerOpen()) this.drawersDue = true;
        if (record.removedNodes.length > 0) {
          places?.touched(record.target);
          if (places !== null) this.queueProviderNotice(record.target);
          if (places !== null) this.queueToldLabels(record.target, places);
          for (const removed of record.removedNodes) {
            places?.removed(removed, record.target);
            // A provider's notice lost its alert: the section's hint is
            // read again, no longer the place's (#294).
            if (places !== null && dom.isElement(removed) && dom.matches(removed, '[role="alert"]')) {
              this.queueProviderNoticeSection(record.target);
            }
            this.queueUsagePanelWithout(removed, record.target);
            // A schedule's glyph bb took away (#375).
            if (places !== null && dom.isElement(removed) && dom.matches(removed, GLYPH)) {
              this.queueGlyphRow(record.target as Element);
            }
            // A sortable row lost its handle: its controls name no label
            // of the place any more (#243).
            if (places !== null && dom.isElement(removed) && dom.matches(removed, SORT_HANDLE)) {
              this.queueSortRowControls(record.target as Element, false);
            }
          }
        }
        this.queueMachineCheckbox(record.target);
        this.queueMentionRow(record.target);
        this.queueCommitSubject(record);
        this.queueLabelButton(record);
        this.queueAccountDialog(record.target);
        if (places !== null) this.queueToldTitle(record.target);
        if (places !== null) this.queueToolCard(record.target);
        this.queueChildToggle(record.target);
        // A text added to or removed from a row's body: its text is read
        // whole again (#385, #394, `rowDetail`).
        if (dom.isElement(record.target) && dom.tagName(record.target) === "PRE" && this.rowDetail(record.target) !== null) {
          this.queue.add(record.target);
        }
        this.queueUsagePanel(record.target);
        // A piece replaced, added or removed: the rows around are read
        // again, and so are the row words that wait there.
        if (dom.isElement(record.target)) {
          this.touch(record.target as Element, true);
          this.queueQueuedWait(record.target as Element);
          this.queueQueuedChange(record.target as Element);
        }
      }
    } catch (error) {
      this.survive(error, record.target, ...record.addedNodes, ...record.removedNodes);
    }
    if (places !== null) {
      try {
        this.queueNamedPlaces(places);
      } catch (error) {
        this.survive(error, this.root);
      }
    }
    if (this.queue.size > 0 || this.staleRows.size > 0 || this.touched.size > 0) this.scheduleFlush();
  }

  /**
   * When `node` is in the ask of an approval card of a tool call that bb
   * changed in place (#379, `APPROVAL_TOOL_SELECTOR`): the card's title and
   * the prompt beside the card in a parent's panel are read again, as the
   * tool the ask names tells whether "Running <tool>" is bb's
   * (`askedToolLabel`). A card bb adds or replaces is read whole anyway.
   */
  private queueToolCard(node: Node): void {
    const element = dom.elementOf(node);
    const card = dom.maybe.closest(element === null ? null : dom.closest(element, APPROVAL_TOOL_SELECTOR), APPROVAL_CARD_SELECTOR) ?? null;
    if (card === null) return;
    const title = dom.querySelector(card, "h3");
    if (title !== null) this.queue.add(title);
    if (dom.matches(card, INLINE_CARD)) this.rereadChildPrompt(card);
  }

  /**
   * A machine's name came or changed beside its checkbox in the dialog that
   * installs bb's CLI skills (`node` in the checkbox's `label`): the
   * checkbox's `aria-label` is read again (`machineCheckbox`), so a
   * translation of ours there gets its English back whatever order bb
   * wrote the two in.
   */
  private queueMachineCheckbox(node: Node): void {
    const element = dom.elementOf(node);
    const checkbox = (element === null ? null : dom.closest(element, "label"))?.querySelector(':scope > button[role="checkbox"]');
    if (checkbox != null && checkbox !== element && dom.matches(checkbox, MACHINE_CHECKBOX_SELECTOR)) this.queue.add(checkbox);
  }

  /**
   * Something in the usage panel's header changed or came (#217), with
   * `added` a node added to the page, which may hold the header: the tab
   * panel, whose `aria-label` names the machine the header's picker shows,
   * is read again, whatever order bb rendered the two in, and where bb
   * leaves that label as it was because it reads the same for another
   * pair ("East Coast Codex usage" of the machine "East" and the provider
   * "Coast Codex", then of "East Coast" and "Codex").
   */
  private queueUsagePanel(node: Node, added = false): void {
    const element = dom.elementOf(node);
    if (element == null) return;
    const header = dom.closest(element, USAGE_PANEL_HEADER) ?? (added ? dom.querySelector(element, USAGE_PANEL_HEADER) : null);
    if (header === null) return;
    // The picker's own hint too: bb may write its `aria-label` before the
    // name it shows (`usagePanelMachine` reads the two together).
    const picker = dom.querySelector(header, 'button[aria-haspopup="menu"]');
    if (picker !== null) this.queue.add(picker);
    // The header's parent may be a form (`dom`).
    const above = dom.parent(header);
    const panel = above === null ? null : dom.querySelector(above, `:scope > ${USAGE_PANEL_HEADER} ~ [role="tabpanel"]`);
    if (panel != null) this.queue.add(panel);
  }

  /**
   * bb changed something in a provider's notice in the compose area
   * (`node`: a changed text, an added node, the parent of a removed one),
   * or added one (`added`): the notice's title, its button and the hint of
   * the section around it are read again, also those of ours that look
   * done. Each reads the title and the description together
   * (`providerNoticeName`), which bb may write one after the other, and a
   * text that left the notice and came back has its English from the move
   * out. A section whose hint changed is `added` too: its alert is the one
   * below it.
   */
  private queueProviderNotice(node: Node, added = false): void {
    const element = dom.elementOf(node);
    if (element == null) return;
    const own = dom.closest(element, PROVIDER_NOTICE);
    const alerts = own !== null ? [own] : added ? dom.querySelectorAll(element, PROVIDER_NOTICE) : [];
    for (const alert of alerts) {
      // The alert may be a form (`dom`).
      const section = dom.parent(alert);
      if (section !== null) this.queue.add(section);
      const title = dom.querySelector(alert, PROVIDER_NOTICE_OWN_TITLE);
      if (title !== null) this.requeueTexts(title);
      const button = dom.querySelector(alert, PROVIDER_NOTICE_OWN_BUTTON);
      if (button !== null) this.requeueTexts(button);
    }
  }

  /**
   * An alert went from `parent`: where that is a section with a hint (a
   * provider's notice, `PROVIDER_NOTICE`), the section is read again, its
   * hint no longer the place's. Only for an alert right in such a section,
   * not for any change in a labelled section (bb's side panel is one).
   */
  private queueProviderNoticeSection(parent: Node): void {
    if (!dom.isElement(parent)) return;
    const section = parent as Element;
    if (dom.localName(section) === "section" && dom.hasAttribute(section, "aria-label")) this.queue.add(section);
  }

  /**
   * The usage panel's header went (`removed`, from `parent`): the tab panel
   * left without it is read again, its hint no longer read with a machine.
   */
  private queueUsagePanelWithout(removed: Node, parent: Node): void {
    if (!dom.isElement(removed) || !dom.isElement(parent)) return;
    const panel = dom.querySelector(parent as Element, ':scope > [role="tabpanel"]');
    if (panel === null) return;
    const element = removed as Element;
    if (dom.matches(element, USAGE_PANEL_HEADER) || dom.querySelector(element, USAGE_PANEL_HEADER) !== null) this.queue.add(panel);
  }

  /**
   * Something came or went in a dialog of the Account Pooler (#209): its
   * title is read again, which the dialog's contents tell
   * (`accountDetailsTitle`: the facts of an account's details), whatever
   * order bb rendered them in.
   */
  private queueAccountDialog(node: Node): void {
    const element = dom.elementOf(node);
    const dialog = element === null ? null : dom.closest(element, ACCOUNT_DIALOG_SELECTOR);
    // The dialog, and the title its id names: either may be a form (`dom`).
    const ids = (dialog === null ? null : dom.attribute(dialog, "aria-labelledby"))?.split(/\s+/) ?? [];
    for (const id of ids) {
      const title = id.length === 0 ? null : dom.getElementById(dom.ownerDocument(dialog!)!, id);
      if (title !== null && dom.contains(dialog!, title) && !dom.contains(title, element!)) this.requeueTexts(title);
    }
  }

  /**
   * bb changed something in a toast or a dialog (`node`): its title is read
   * again, which its description tells (a marketplace's "Added <name>" and
   * "Remove <name>?", `marketplaceText`, #246), whatever order bb wrote
   * the two in.
   */
  private queueToldTitle(node: Node): void {
    const element = dom.elementOf(node);
    if (element == null) return;
    const toast = dom.closest(element, "[data-sonner-toast]");
    if (toast !== null) {
      for (const title of dom.querySelectorAll(toast, TOAST_TITLE)) if (!dom.contains(title, element)) this.requeueTexts(title);
      return;
    }
    const dialog = dom.closest(element, DIALOG);
    if (dialog !== null) this.queueDialogTitle(dialog, element);
  }

  /**
   * bb changed something (`node`: a changed text, an added node, the parent
   * of a removed one) where the words stand that tell a place of the table
   * (#375, `LABEL_PLACES`' `told`): the labels that read them in that scope
   * are read again, also those of ours that look done, whichever bb wrote
   * first; told words that came, changed or went make the label the
   * place's, or no longer: where a row's label may stand (`reread`, its
   * element by default: a description that is no longer the title's
   * neighbour is read again too). A change inside the label itself is
   * queued anyway. A row whose label is a hint (part 3): its element is read
   * again, also where the told words stand inside it (a preset's button
   * around its name), the scope itself included; one that holds a
   * tooltip's text has its open tooltip read again (`NamedPlaces.linked`).
   * A hint's place of its own code (a provider's notice's section) is read
   * again there (`queueProviderNotice`).
   */
  private queueToldLabels(node: Node, places: NamedPlaces): void {
    // What bb changed, and each scope above it, as the prototypes have them:
    // any may be a form (`dom`).
    const changed = dom.elementOf(node);
    if (changed === null) return;
    const above = (scopes: string) => (scope: Element): Element | null => {
      const parent = dom.parent(scope);
      return parent === null ? null : dom.closest(parent, scopes);
    };
    const aboveText = above(TOLD_SCOPES);
    for (let scope = dom.closest(changed, TOLD_SCOPES); scope !== null; scope = aboveText(scope)) {
      for (const row of TOLD_TEXT_ROWS) {
        if (!toldOf(row).some((told) => dom.matches(scope, told.scope))) continue;
        for (const label of dom.querySelectorAll(scope, row.reread ?? row.element)) {
          if (!dom.contains(label, changed)) this.requeueTexts(label);
        }
      }
    }
    // The hint rows (part 3): a text bb changed in place counts only where
    // it is told words themselves (one `matches`; texts change all the time
    // in a timeline); nodes bb added or removed, anywhere in a scope. bb's
    // words that tell a place never stand in an editor (the composer's text,
    // in the same scope as its send button, changes as a person types).
    if (dom.isElement(node) ? false : !dom.matches(changed, TOLD_HINT_WORDS)) return;
    if (dom.closest(changed, EDITABLE) !== null) return;
    const aboveHint = above(TOLD_HINT_SCOPES);
    for (let scope = dom.closest(changed, TOLD_HINT_SCOPES); scope !== null; scope = aboveHint(scope)) {
      for (const row of TOLD_HINT_ROWS) {
        if (!toldOf(row).some((told) => dom.matches(scope, told.scope))) continue;
        const selector = row.reread ?? row.element;
        const elements = [...(dom.matches(scope, selector) ? [scope] : []), ...dom.querySelectorAll(scope, selector)];
        for (const element of elements) {
          this.queue.add(element);
          if (row.holds.includes("tooltip")) places.linked(element, null);
        }
      }
    }
  }

  /**
   * bb changed something inside a phone's recent thread's link (`node`, a
   * text, an element, the parent of a removed node): the link reads its
   * hint by the title in it (`nameHint`), so it is read again (#375, part 3).
   */
  private queueRecentThread(node: Node): void {
    const changed = dom.elementOf(node);
    if (changed === null) return;
    // A text bb changed: only one of a recent thread's title (one `matches`).
    if (!dom.isElement(node) && !dom.matches(changed, PHONE_RECENT_TITLE)) return;
    const link = dom.closest(changed, PHONE_RECENT_THREAD);
    if (link !== null) this.queue.add(link);
  }

  /**
   * A hint in a project variable's row changed (`element`): bb names the
   * row's buttons by what its name field holds ("Show <name>", "Remove
   * <name>", bb's "value" and "variable" while it is empty), and its value
   * field reads that field (`project-variable`), which React fills without
   * a change bb's markup shows otherwise, so the field is read again (#375,
   * part 3).
   */
  private queueVariableValue(element: Element): void {
    const row = dom.closest(element, VARIABLE_ROW);
    if (row === null) return;
    for (const field of dom.querySelectorAll(row, VARIABLE_VALUE)) if (field !== element) this.queue.add(field);
  }

  /**
   * bb's glyph in a row's header changed (`element`, an icon or its root):
   * a plugin's schedule tells its next run from the last run's error by it
   * (#375, `plugin-schedule`), also where the error reads like the date, so
   * the row's cells are read again.
   */
  private queueGlyphRow(element: Element): void {
    // What bb changed, the cell's row and its cells: any may be a form (`dom`).
    const header = dom.closest(element, 'th[scope="row"]');
    const row = header === null ? null : dom.parent(header);
    if (row === null || dom.localName(row) !== "tr") return;
    for (const cell of dom.children(row)) if (dom.localName(cell) === "td") this.requeueTexts(cell);
  }

  /**
   * The headings that label `dialog` (also those that did, `before`) are
   * read again, but one that holds `changed`, bb's own change.
   */
  private queueDialogTitle(dialog: Element, changed: Element | null, before: string | null = null): void {
    for (const id of `${dom.attribute(dialog, "aria-labelledby") ?? ""} ${before ?? ""}`.split(/\s+/)) {
      // The dialog, and the title its id names: either may be a form (`dom`).
      const title = id.length === 0 ? null : dom.getElementById(dom.ownerDocument(dialog)!, id);
      if (title !== null && dom.contains(dialog, title) && (changed === null || !dom.contains(title, changed))) this.requeueTexts(title);
    }
  }

  /**
   * A commit's short sha came or went before a label (`COMMIT_SELECTOR`):
   * the Diff tab's picker shows a commit after bb's choice, or the other
   * way round. React keeps the label's text where it reads the same (a
   * commit titled "All changes" after bb's "All changes"), so the element
   * is read again: a subject gets its English back, bb's label its
   * translation.
   */
  private queueCommitSubject(record: MutationRecord): void {
    if (!dom.isElement(record.target)) return;
    const target = record.target as Element;
    const label = dom.lastElementChild(target);
    if (label === null || !dom.matches(target, PICKER_COMMIT) || !dom.matches(label, 'span[class~="truncate"]')) return;
    const shaGone = [...record.removedNodes].some(
      (node) => dom.nodeType(node) === Node.ELEMENT_NODE && dom.matches(node as Element, PICKER_SHA),
    );
    if (shaGone || dom.matches(label, COMMIT_SELECTOR)) this.queue.add(target);
  }

  /**
   * A colour dot came or went in the label button of the Tasks plugin's new
   * task dialog (`TASK_TITLE_SELECTOR`): with one dot the button shows the
   * chosen label's name, with more bb's count ("2 labels"). React keeps the
   * button's text where it reads the same (a label named "2 labels"), so
   * the button is read again: a name gets its English back, bb's count its
   * translation (#273, tier 2, part 2).
   */
  private queueLabelButton(record: MutationRecord): void {
    if (!dom.isElement(record.target)) return;
    const dots = record.target as Element;
    const button = dom.parent(dots);
    if (button === null || dom.tagName(button) !== "BUTTON" || !dom.matches(dots, LABEL_DOTS)) return;
    this.queue.add(button);
  }

  /**
   * The link over a thread's row and the row's toggle read the title the
   * row shows (`threadTitle`, `threadToggleTitle`): when bb puts a title
   * back (a rename given up: the input goes, the title returns, the hints
   * stay) or changes its `title`, the row's link and toggle are looked at
   * again. So is the split mini-map of a group's header when bb puts the
   * group's name back or renames it (`GROUP_SPLIT_MAP`): one that came
   * while the editor stood in the name's place was read without the name.
   */
  private queueThreadLink(node: Node): void {
    if (!dom.isElement(node)) return;
    const element = node as Element;
    const title = dom.matches(element, THREAD_TITLE) ? element : dom.querySelector(element, THREAD_TITLE);
    // A phone's recent thread reads its link by the title in it (#375, part 3).
    const recent = dom.maybe.closest(title, PHONE_RECENT_THREAD);
    if (recent != null) {
      this.queue.add(recent);
      return;
    }
    const row = dom.maybe.closest(title, SIDEBAR_ROW);
    if (row == null) {
      if (this.nameHints !== null) this.queueGroupSplitMap(element);
      return;
    }
    const hints = this.nameHints === null ? THREAD_TOGGLE : `${THREAD_LINK}, ${THREAD_TOGGLE}, ${THREAD_SPLIT_MAP}`;
    for (const found of dom.querySelectorAll(row, hints)) {
      if (dom.closest(found, SIDEBAR_ROW) === row && !dom.contains(element, found)) this.queue.add(found);
    }
  }

  /** The split mini-maps of the group header whose name `element` is or holds (`queueThreadLink`). */
  private queueGroupSplitMap(element: Element): void {
    const name = dom.matches(element, GROUP_NAME) ? element : dom.querySelector(element, GROUP_NAME);
    const row = dom.maybe.closest(name, SIDEBAR_ROW);
    if (row == null || [...dom.querySelectorAll(row, THREAD_LINK)].some((link) => dom.closest(link, SIDEBAR_ROW) === row)) return;
    for (const map of dom.querySelectorAll(row, GROUP_SPLIT_MAP)) {
      if (dom.closest(map, SIDEBAR_ROW) === row && !dom.contains(element, map)) this.queue.add(map);
    }
  }

  /**
   * The hints and texts that read a name somewhere else (`namePlace`,
   * `tooltipHint`, `sheetTitle`) and what bb just changed there
   * (`places`, one batch of records) are looked at again: a hint once per
   * place, whatever order the name and the hint came in.
   */
  private queueNamedPlaces(places: NamedPlaces): void {
    for (const [container, selector] of places.hints) {
      for (const hint of dom.querySelectorAll(container, selector)) this.queue.add(hint);
    }
    for (const element of places.own) this.queue.add(element);
    for (const row of places.rows) this.queue.add(row);
    this.queueSortableHandles(places.changed);
    for (const content of places.tooltips) this.requeueTexts(content);
    for (const element of places.texts) this.requeueTexts(element);
    const document = dom.ownerDocument(this.root) ?? globalThis.document;
    const sheets = new Set(places.sheets);
    if (places.groups) for (const sheet of dom.documentQuerySelectorAll(document, GROUP_SHEET)) sheets.add(sheet);
    for (const sheet of sheets) {
      const title = dom.attribute(sheet, "aria-labelledby");
      const heading = title === null || title.length === 0 ? null : dom.getElementById(document, title);
      if (heading !== null && dom.contains(sheet, heading)) this.requeueTexts(heading);
      for (const menu of dom.querySelectorAll(sheet, ":scope > [aria-label]")) this.queue.add(menu);
    }
  }

  /**
   * The handles of the rows of lists sorted by dragging that hold one of
   * `changed`, bb's changes of one batch: a handle reads its row's label
   * (`sortableLabel`), which bb may write after the hint, at any depth of
   * the row; so do the row's controls (`SORT_ROW_CONTROLS`). The page's handles are looked up once a batch, and each
   * element above a change once, however many changes share it.
   */
  private queueSortableHandles(changed: ReadonlySet<Element>): void {
    if (changed.size === 0) return;
    const rows = new Map<Element, Element[]>();
    for (const handle of dom.querySelectorAll(this.root, SORT_HANDLE)) {
      const row = dom.parent(handle);
      if (row !== null) rows.set(row, [...(rows.get(row) ?? []), handle]);
    }
    if (rows.size === 0) return;
    const seen = new Set<Element>();
    for (const element of changed) {
      for (let at: Element | null = element; at !== null && !seen.has(at); at = dom.parent(at)) {
        seen.add(at);
        const handles = rows.get(at);
        if (handles === undefined) continue;
        for (const handle of handles) this.queue.add(handle);
        // The row's controls name its label too (#243).
        // Each of them, also one that no longer reads a label (a second
        // handle came), which gets its usual reading back.
        for (const control of dom.querySelectorAll(at, SORT_ROW_CONTROLS)) this.queue.add(control);
      }
    }
  }

  /**
   * The controls of a row in a list sorted by dragging (`SORT_ROW_CONTROLS`)
   * are read again: the row of `element`, a handle whose hint changed
   * (`handle`), or `element` itself, a row whose handle bb removed. A
   * handful of elements, the row's children and grandchildren.
   */
  private queueSortRowControls(element: Element, handle: boolean): void {
    const row = handle ? (dom.matches(element, SORT_HANDLE) ? dom.parent(element) : null) : element;
    if (row === null) return;
    for (const control of dom.querySelectorAll(row, SORT_ROW_CONTROLS)) {
      if (control !== element) this.queue.add(control);
    }
  }

  /**
   * The menus labelled (`aria-labelledby`) by a menu's button or a drawer's
   * heading in `node`, which bb added after them: their items are read
   * again (`machineInPicker`), a machine's name given its English back.
   */
  private queueLabelledMenus(node: Node): void {
    if (!dom.isElement(node)) return;
    const element = node as Element;
    const ids = [...(dom.matches(element, MENU_LABEL) ? [element] : []), ...dom.querySelectorAll(element, MENU_LABEL)].map((label) => dom.id(label));
    if (ids.length === 0) return;
    const document = dom.ownerDocument(this.root) ?? globalThis.document;
    for (const menu of dom.documentQuerySelectorAll(document, LABELLED_MENU)) {
      // A labelled menu or dialog may be a form (`dom`).
      const labels = dom.attribute(menu, "aria-labelledby")?.split(/\s+/) ?? [];
      if (!dom.contains(element, menu) && labels.some((id) => ids.includes(id))) this.queue.add(menu);
    }
  }

  /**
   * `element` and its texts are read again in the next flush, also a text
   * that holds a translation of ours (which is otherwise left as it is).
   */
  private requeueTexts(element: Element): void {
    this.queue.add(element);
    const walker = dom.createTreeWalker(dom.ownerDocument(element) ?? document, element, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text !== null; text = walker.nextNode()) this.placedTexts.add(text as Text);
  }

  /**
   * A text or hint of ours that bb wrote is bb's from then on, even when
   * it reads like our translation (bb wrote twice before a flush, or React
   * wrote our words, which it does only when its own value changed: a
   * message that quotes the label): nothing puts English over it.
   */
  private forgetOverwritten(records: readonly MutationRecord[]): void {
    for (const record of records) {
      if (record.type === "characterData") {
        const text = record.target as Text;
        if (this.writtenText.has(text)) this.forgetText(text);
      } else if (record.type === "attributes" && record.attributeName !== null) {
        const element = record.target as Element;
        if (this.writtenAttributes.get(element)?.has(record.attributeName) === true) {
          this.forgetAttribute(element, record.attributeName);
        }
      }
    }
  }

  /** Turns translation off and puts the English labels and title back. */
  stop(): void {
    // bb's last changes, not yet delivered, may have written over ours.
    this.forgetOverwritten(this.observer?.takeRecords() ?? []);
    this.observer?.disconnect();
    this.observer = null;
    this.titleTranslator?.stop();
    this.titleTranslator = null;
    this.cancelFlush();
    if (this.missingTimer !== null) {
      clearTimeout(this.missingTimer);
      this.missingTimer = null;
    }
    this.enabled = false;
    this.revert();
  }

  /** Processes the pending queue immediately (used by tests). */
  flush(): void {
    // bb's changes not yet delivered come first, so that a flush never
    // drops them with its own.
    const pending = this.observer?.takeRecords() ?? [];
    if (pending.length > 0) this.receive(pending);
    this.cancelFlush();
    const queued = this.queue;
    this.queue = new Set();
    const stale = this.staleRows;
    this.staleRows = new Set();
    // The spares change places with what this flush takes: each is empty
    // after a flush.
    const touched = this.touched;
    this.touched = this.spareTouched;
    this.spareTouched = touched;
    const added = this.added;
    if (added.size > 0) this.added = new Set();
    try {
      // First the rows around bb's changes, so that a new piece joins its
      // row instead of being translated alone.
      this.rereadRowsSurviving(stale, touched);
      touched.clear();
      for (const node of queued) {
        try {
          // As the prototype has it: it may be a form (`dom`).
          if (!dom.isConnected(node)) continue;
          this.translateSubtree(node, true, added.has(node));
        } catch (error) {
          this.survive(error, node);
        }
      }
      // A text bb changed that fits other row slots now, a row word that
      // would take a piece of a row after it (`translateRow`), a row bb
      // moved that reads otherwise now (`rowStands`): read again.
      if (this.touched.size > 0 || this.staleRows.size > 0) {
        const late = this.touched;
        this.touched = touched;
        this.spareTouched = late;
        const lateStale = this.staleRows;
        this.staleRows = new Set();
        this.rereadRowsSurviving(lateStale, late);
      }
      // The titles of the rows read again around bb's changes, and the drawers' (#451).
      this.rereadRowTitles();
      this.rereadDrawerTitles();
    } finally {
      this.spareTouched.clear();
      this.endPass();
      // Each write of ours took its own change off the observer; anything
      // left is someone else's.
      const records = this.observer?.takeRecords() ?? [];
      if (records.length > 0) this.receive(records);
    }
    // What the second reading left for the rows (`translateRow`) comes next.
    if (this.staleRows.size > 0 || this.touched.size > 0) this.scheduleFlush();
    this.pruneTouched();
    this.flushMissingSoon();
  }

  /**
   * `rereadRows`; what goes wrong there on a page with a form whose
   * controls hide its members ends that reading, and the flush goes on
   * (`survive`).
   */
  private rereadRowsSurviving(stale: ReadonlySet<RowState>, touched: Touched): void {
    try {
      this.rereadRows(stale, touched);
    } catch (error) {
      this.survive(error, this.root);
    }
  }

  /** Forgets what a pass knew of the page: the next one reads it as bb left it. */
  private endPass(): void {
    // A clear allocates even where there is nothing to clear.
    if (this.childTextCache.size > 0) this.childTextCache.clear();
    if (this.rowMisses.size > 0) this.rowMisses.clear();
    if (this.rowsStanding.size > 0) this.rowsStanding.clear();
    if (this.rowReadCache.size > 0) this.rowReadCache.clear();
    if (this.rowLocks.size > 0) this.rowLocks.clear();
    if (this.onePieceRows.size > 0) this.onePieceRows.clear();
    if (this.noticeReads.size > 0) this.noticeReads.clear();
    if (this.askedTools.size > 0) this.askedTools.clear();
    if (this.longBlank.size > 0) this.longBlank.clear();
    if (this.mentionGroups.size > 0) this.mentionGroups.clear();
    if (this.mentionKindGroups.size > 0) this.mentionKindGroups.clear();
  }

  private scheduleFlush(): void {
    if (this.flushHandle !== null) return;
    const raf =
      typeof requestAnimationFrame === "function"
        ? requestAnimationFrame
        : (callback: FrameRequestCallback) =>
            setTimeout(() => callback(0), 16) as unknown as number;
    this.flushHandle = raf(() => {
      this.flushHandle = null;
      if (this.enabled) this.flush();
    }) as unknown as number;
  }

  private cancelFlush(): void {
    if (this.flushHandle === null) return;
    if (typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.flushHandle);
    } else {
      clearTimeout(this.flushHandle as unknown as ReturnType<typeof setTimeout>);
    }
    this.flushHandle = null;
  }

  /**
   * Translates `node` and what it holds, and gives a label of ours found in
   * a place that keeps bb's English its English back: under
   * `translate="no"`, in a name a person gave, in a protected area.
   * `protectedAreas`: whether the protected areas inside `node` are looked
   * through for labels of ours, which only a move can bring there; the
   * first pass, before anything is ours, skips them.
   * `moved`: bb added `node` (`RowLook`), so a text of ours in it moved.
   */
  private translateSubtree(node: Node, protectedAreas: boolean, moved = false): void {
    this.walkDepth += 1;
    try {
      this.walkSubtree(node, protectedAreas, moved);
    } finally {
      this.walkDepth -= 1;
      // What the walk knew of names holds for that walk only.
      if (this.walkDepth === 0 && this.clearOfNames.size > 0) this.clearOfNames.clear();
      // The rows' titles, once their pieces are read, and the drawers' (#451).
      if (this.walkDepth === 0) {
        this.rereadRowTitles();
        this.rereadDrawerTitles();
      }
    }
  }

  /**
   * `translateSubtree`, inside its walk. The walk reads every node it goes
   * by as the prototypes have it (`dom`): any of them may be a form whose
   * controls hide its members (#414). Code of bb's markup it calls for a
   * node may still read one directly; what goes wrong there on a page with
   * such a form ends with that node (`survive`).
   */
  private walkSubtree(node: Node, protectedAreas: boolean, moved: boolean): void {
    const look: RowLook = moved ? "moved" : "no";
    if (dom.isText(node)) {
      try {
        this.translateTextNode(node, look);
      } catch (error) {
        this.survive(error, node);
      }
      return;
    }
    if (!dom.isElement(node)) return;

    const element = node;
    try {
      // A weak boundary: inside an input there are still hints to translate,
      // and its content is cut off by the check on every text node. A label
      // of ours that bb moved in here gets its English back. An editor's
      // placeholder there is read for the stylesheet. A row's body is
      // read (#385, #394, `rowDetail`), and so are a message's action
      // buttons, in it or on it (#460, `messageAction`).
      if (this.hintsProtected(element) && !(dom.tagName(element) === "PRE" && this.rowDetail(element) !== null)) {
        this.notePlaceholders(element);
        this.restoreWithin(element, moved);
        this.translateMessageActions(element);
        return;
      }
      // translate="no" may hold a translate="yes" further in; only a subtree
      // without one is skipped whole, the rest is decided node by node. A
      // name a person gave is skipped whole.
      if (this.keptThroughout(element)) {
        // bb's editor is translate="no" itself; its placeholder is read.
        if (dom.matches(element, EDITOR_SELECTOR)) this.notePlaceholders(element);
        // A changed file's name keeps its text; its `title` is read (#457).
        const file = this.changedFileTitle(element);
        this.restoreWithin(element, moved, file ? "title" : null);
        if (file) this.translateAttributes(element, true);
        return;
      }
    } catch (error) {
      // Whether it is kept as written is not known: what it holds is left as it is.
      this.survive(error, element);
      return;
    }
    try {
      this.translateAttributes(element);
      this.rereadChildPrompt(element);
      this.rereadQuestionShell(element);
      this.rereadWorkflowPhases(element);
    } catch (error) {
      // Its own hints and what it reads again: what it holds is walked still.
      this.survive(error, element);
    }

    const walker = dom.createTreeWalker(
      dom.ownerDocument(element)!,
      element,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode: (candidate: Node) => {
          if (!dom.isElement(candidate)) return NodeFilter.FILTER_ACCEPT;
          try {
            return this.acceptInWalk(candidate, protectedAreas, moved);
          } catch (error) {
            // What it holds is left as it is.
            this.survive(error, candidate);
            return NodeFilter.FILTER_REJECT;
          }
        },
      },
    );

    let current = walker.nextNode();
    while (current !== null) {
      try {
        if (dom.isText(current)) this.translateTextNode(current, look);
        else this.translateAttributes(current as Element);
      } catch (error) {
        this.survive(error, current);
      }
      current = walker.nextNode();
    }
  }

  /**
   * Reads the hints of bb's own buttons under a message in `root` or on it
   * (`messageAction`, #460), which the message's column around them keeps
   * out of the walk: one `closest` for a root in a message's text or
   * another protected area, else one `querySelectorAll`.
   */
  private translateMessageActions(root: Element): void {
    if (dom.closest(root, ATTRIBUTE_PROTECTED_BESIDES_MESSAGE_COLUMN) !== null) return;
    if (this.messageAction(root)) this.translateAttributes(root);
    for (const button of dom.querySelectorAll(root, MESSAGE_ACTION_SELECTOR)) {
      if (this.messageAction(button)) this.translateAttributes(button);
    }
  }

  /**
   * Whether `element` is one of bb's own buttons under a message
   * (`MESSAGE_ACTION_SELECTOR`, #460): its hints are read although the
   * message's column around it keeps hints as written, unless another
   * protection holds it (another protected area, the row's metadata,
   * `translate="no"`, a name a person gave).
   */
  private messageAction(element: Element): boolean {
    return (
      dom.tagName(element) === "BUTTON" &&
      dom.hasAttribute(element, "aria-label") &&
      dom.matches(element, MESSAGE_ACTION_SELECTOR) &&
      dom.closest(element, ATTRIBUTE_PROTECTED_BESIDES_MESSAGE_COLUMN) === null &&
      !this.keptAsWritten(element)
    );
  }

  /**
   * Whether `element`'s hints keep bb's English for the area around it
   * (`ATTRIBUTE_PROTECTED_SELECTOR`): a message's action button is read
   * (`messageAction`, #460).
   */
  private hintsProtected(element: Element): boolean {
    return dom.closest(element, ATTRIBUTE_PROTECTED_SELECTOR) !== null && !this.messageAction(element);
  }

  /** Queues the changed file's button beside `icon`, its row's state icon (#457). */
  private queueChangedFile(icon: Element): void {
    if (dom.tagName(icon) !== "SPAN" || dom.attribute(icon, "role") !== "img") return;
    const row = dom.parent(icon);
    const button = row === null ? null : dom.querySelector(row, ":scope > span > button[title]:first-child");
    if (button !== null) this.queue.add(button);
  }

  /**
   * Which hints `element` reads in a place that keeps every other hint as
   * written (`restoreWithin` leaves them): all of a message's action
   * button (#460), a changed file's `title` (#457), else none.
   */
  private ownHints(element: Element): OwnHints {
    return this.messageAction(element) ? "all" : this.changedFileTitle(element) ? "title" : null;
  }

  /**
   * Whether `element` is a changed file's button whose `title` is read
   * (`CHANGED_FILE_BUTTON`, #457), although the button is a file's name
   * that keeps its text and other hints as written: its `title`, read as
   * bb's English, starts with the state its row's icon names, then " · ";
   * no protected area, `translate="no"` or name of a person around the
   * button holds it, nor another plugin's root than the Git plugin's.
   */
  private changedFileTitle(element: Element): boolean {
    if (dom.tagName(element) !== "BUTTON" || !dom.hasAttribute(element, "title") || !dom.matches(element, CHANGED_FILE_BUTTON)) return false;
    if (dom.closest(element, ATTRIBUTE_PROTECTED_SELECTOR) !== null || translationOff(element)) return false;
    // In bb's info section, the Git plugin's or one without a plugin's root
    // around it; another plugin's row of the same kit is its own.
    const plugin = dom.closest(element, "[data-bb-plugin]");
    if (plugin !== null && dom.attribute(plugin, "data-bb-plugin") !== "bb--git") return false;
    const holder = dom.parent(element);
    const row = holder === null ? null : dom.parent(holder);
    if (holder === null || row === null || this.keptAsWritten(holder)) return false;
    const icon = dom.querySelector(row, ':scope > span[role="img"][aria-label]');
    const state = icon === null ? null : this.englishAttribute(icon, "aria-label");
    const title = this.englishAttribute(element, "title");
    return state !== null && title !== null && state.length > 0 && title.startsWith(`${state} · `);
  }

  /** Whether the walk of `walkSubtree` takes `candidate` in (`NodeFilter`). */
  private acceptInWalk(candidate: Element, protectedAreas: boolean, moved: boolean): number {
    if (
      dom.matches(candidate, ATTRIBUTE_PROTECTED_SELECTOR) &&
      // A row's body is read whole (#385, #394, `rowDetail`).
      !(dom.tagName(candidate) === "PRE" && this.rowDetail(candidate) !== null)
    ) {
      this.notePlaceholders(candidate);
      if (protectedAreas) this.restoreWithin(candidate, moved);
      // A message's action buttons are read in its column (#460).
      if (dom.matches(candidate, MESSAGE_COLUMN)) this.translateMessageActions(candidate);
      return NodeFilter.FILTER_REJECT;
    }
    // bb's editor is translate="no" itself, for what is typed there;
    // its placeholder is bb's and is read before the check below.
    if (dom.matches(candidate, EDITOR_SELECTOR)) this.notePlaceholders(candidate);
    const epoch = this.pageEpoch;
    if (
      (dom.hasAttribute(candidate, "translate") && translationOffThroughout(candidate)) ||
      (dom.matches(candidate, USER_CONTENT_SELECTOR) && !this.namedByBb(candidate)) ||
      (dom.matches(candidate, PICKER_NAMES) && this.pickerShowsName(candidate)) ||
      this.accountDetailsTitle(candidate, false)
    ) {
      // A changed file's name keeps its text; its `title` is read (#457).
      const file = this.changedFileTitle(candidate);
      this.restoreWithin(candidate, moved, file ? "title" : null);
      if (file) this.translateAttributes(candidate, true);
      return NodeFilter.FILTER_REJECT;
    }
    // No name itself, in a parent known to be none and not inside
    // one: neither is it inside one (`inPersonsName`; an account's
    // title is looked for in the closest `h2`, itself or the
    // parent's).
    const parent = dom.parent(candidate);
    if (parent !== null && this.pageEpoch === epoch && this.clearOfNames.get(parent) === epoch) {
      this.clearOfNames.set(candidate, epoch);
    }
    return NodeFilter.FILTER_ACCEPT;
  }

  /**
   * What went wrong while the translator read `node` (or `others`, what bb
   * added or removed there) (#414). Where the page of one of them holds a
   * form whose controls hide its members (`dom.hidingFormOnPage`: a row, a
   * place or a card around `node` may reach it, also one bb took off the
   * page), code of bb's markup may have read one of those members directly
   * and taken a control for it: the work on `node` ends here, the error is
   * reported (`reportError`: the console, a test's unhandled errors), and
   * the walk, the batch of bb's changes or the flush goes on. On any other
   * page the error goes on, as before.
   */
  private survive(error: unknown, node: Node, ...others: Node[]): void {
    // Something that is no node (a control a form's member was taken for) came from such a form too.
    const near = (candidate: Node) => {
      try {
        return dom.hidingFormOnPage(candidate);
      } catch {
        return true;
      }
    };
    if (!near(node) && !others.some(near)) throw error;
    const report = (globalThis as { reportError?: (error: unknown) => void }).reportError;
    if (typeof report === "function") report(error);
    else
      setTimeout(() => {
        throw error;
      }, 0);
  }

  private translateTextNode(node: Text, look: RowLook = "no"): void {
    // A text of ours that bb wrote over is bb's: the pair is forgotten, so
    // that bb writing our words into it later (off the page, unseen) does
    // not make it ours again.
    this.forgetOverwrittenText(node);
    // A row bb took off the page that bb moved it out of reads it no more.
    if (look === "moved") this.letGo(node);
    // Our own string, unchanged since: nothing to do, unless its key has
    // context entries or is a plugin name; then the node may have moved to
    // another place.
    const ours = this.writtenText.get(node) === node.data;
    const english = ours ? this.originalText.get(node) : node.data;
    if (english === undefined || node.parentElement === null) return;
    // The body of an error's, a warning's or an operation's row (#385,
    // #394): its detail, a protected `pre`, read whole (`rowDetail`), or
    // kept as written.
    const detailRow = dom.tagName(node.parentElement) === "PRE" ? this.rowDetail(node.parentElement) : null;
    if (detailRow !== null) {
      const output = this.keptAsWritten(node.parentElement) ? null : this.rowDetailText(node, english, detailRow);
      if (output !== null) {
        this.writeTranslation(node, english, output);
        // Moved out of the body, it is read where it is then.
        this.placedTexts.add(node);
      } else if (ours) {
        this.giveBack(node);
      }
      return;
    }
    // What the plugin wrote or holds in a row; nothing else can need its
    // English back.
    const tracked = this.tracks(node);
    // A label of ours moved under translate="no", into a name a person
    // gave or an agent's words (also a name in one of bb's sentences,
    // `NAME_SENTENCES`), into a protected area (a message, code,
    // data-bb-i18n-skip), into the provider's reason for an approval or
    // into an agent's words outside its cards (`agentWords`) gets its
    // English back.
    const sentence = this.sentenceOf(node);
    // A text that tells a question's row in the timeline (its lead, its
    // answer) gives back what the row's other pieces took of ours before
    // they turned out to be the agent's.
    this.releaseAgentPieces(node);
    // Whether a protected area holds the text, and which of bb's words of a
    // queued row or wait it is (#352, #389, #390): read once.
    let reading: QueuedReading | null = null;
    const readingOf = (): QueuedReading => (reading ??= queuedReading(node.parentElement!, PROTECTED_AREAS));
    if (
      this.keptAsWritten(node.parentElement) ||
      isMarketplaceTitle(node) ||
      sentence?.names[sentence.at] === true ||
      (tracked && readingOf().protected) ||
      this.providerTitle(node.parentElement, english) ||
      this.agentWords(node.parentElement, english)
    ) {
      this.giveBack(node);
      return;
    }
    // bb's word that completes a sentence around a name: a translation of
    // ours that a piece took before it turned out to be a name goes back.
    if (sentence !== null) {
      sentence.texts.forEach((text, index) => {
        if (sentence.names[index] === true && this.writtenText.get(text) === text.data) this.giveBack(text);
      });
    }
    const row = this.rowOf.get(node);
    if (row !== undefined) {
      // A piece of a row the plugin shows: the row decides. A fixed piece
      // (a command) may change and the row holds; any other change by bb
      // dissolves the row, and its pieces are looked at again. A piece of a
      // row read piece by piece shows its own label: where that depends on
      // the place (a context entry, a plugin's name), it is read again.
      // A piece bb moved out of its row's element after it took the
      // element off the page (a change `rereadRows` never saw): the row
      // comes apart, and the piece reads where it is now (`leftRow`).
      if (!dom.contains(row.container, node)) {
        this.leftRow(node, row, null);
        return;
      }
      // A row bb moved (it came in a node bb added) that reads otherwise
      // now: bb changed it off the page. Read again at the end of the
      // flush, as on a first render.
      if (look === "moved" && !this.staleRows.has(row) && !this.rowStands(row)) {
        this.staleRows.add(row);
        return;
      }
      if (ours) {
        if (row.pieceWise && !row.fixed.includes(node) && this.dependsOnPlace(english)) {
          this.writeTranslation(node, english, this.labelText(node, english).output ?? english);
        }
        return;
      }
      if (this.holdsRow(node)) return;
      this.breakRow(node);
      if (this.writtenText.get(node) === node.data) return;
    }
    // A detail line of the approval card is translated by its label only,
    // its value copied as bb wrote it, also when a template translated the
    // line before it came into the card.
    if (this.approvalLine(node.parentElement)) {
      const line = translateApprovalLine(this.dictionary, english, this.templates, this.approvalLabels);
      const next = line.output ?? (ours ? english : null);
      if (next === null) {
        if (!line.known) this.recordMissing(english, node.parentElement, false);
        return;
      }
      this.writeTranslation(node, english, next);
      if (this.writtenText.get(node) === node.data) this.approvalWritten.add(node);
      return;
    }
    // A detail line we translated in the approval card that bb moved out
    // of it is translated where it is now.
    const leftCard = this.approvalWritten.delete(node);
    // A note in the usage views is read again too: what it is depends on
    // the panel's header, which bb may render after it (a notice the
    // header tells is a placed text already). So is the Account Pooler's
    // "Last used" that a label of ours moved into (`accountLastUsed`), and
    // a row word that may complete its row now (`RowLook`).
    if (
      ours &&
      !(look === "row" || (look === "moved" && this.rowWord(english))) &&
      !leftCard &&
      !this.dependsOnPlace(english) &&
      !this.placedTexts.has(node) &&
      !this.listTimeTexts.has(node) &&
      !this.usageNote(node.parentElement) &&
      !this.lastUsedValue(node.parentElement) &&
      // A label of ours that bb moved into a developer plugin's surface is
      // read there by exact entries only (#350); one that may be a label of
      // a place around a name is read for where it is now (`namedText`).
      !developerPlugin(node.parentElement) &&
      // So is one bb moved into a timeline row of one piece that no lead
      // tells, read by exact entries (and its place's) only there (#358,
      // #378, #380, #385).
      this.onePiece(node.parentElement) === null &&
      !this.mayBeNamedText(english) &&
      // And one of bb's words in a queued message's row or wait, where its
      // element tells what it is (#352, #389, #390): a retry's wait by its
      // row's cell or its icon, a notice by its icon; also a label of ours
      // that turned into one there (a wait above the queue whose icon
      // turned into bb's retry icon). The text is tracked: its reading is
      // there already.
      !this.queuedTexts.has(node) &&
      readingOf().place === null
    ) {
      return;
    }
    // A node the plugin tracks was found outside a protected area above.
    // bb's status of a queued message in its protected row is read (#352).
    if (!tracked && readingOf().protected) return;
    const { place } = readingOf();
    if (place === null) this.queuedTexts.delete(node);
    else this.queuedTexts.add(node);
    // bb's words in a queued message's row and wait that only their place
    // reads (#389, #390): a system notice, the sender's "From" and "Agent",
    // the countdown, a retry's status. Looked at again wherever bb moves
    // them.
    const queued = place === null ? undefined : this.queuedText(node, english, place);
    if (queued !== undefined) {
      const next = queued ?? (ours ? english : null);
      if (next !== null) this.writeTranslation(node, english, next);
      this.placedTexts.add(node);
      return;
    }
    // The tooltip of a button whose hint holds the name of its place (a
    // group's new-thread button: "New thread in <project>") repeats that
    // hint: it reads as the button's hint does (`tooltipHint`). The title
    // of a project group's touch sheet holds the group's name too, in texts
    // of its own (`sheetTitle`).
    // Such a text is looked at again wherever bb moves it.
    // The skills plugin's own tooltips around its providers ("Read by
    // <providers>"): told by their words and the tooltip's own markup,
    // before a tooltip's trigger is looked for (#245).
    const providers = this.skillTooltip(node, english);
    if (providers !== undefined) {
      const next = providers ?? (ours ? english : null);
      if (next !== null) this.writeTranslation(node, english, next);
      this.placedTexts.add(node);
      return;
    }
    const tooltip = this.tooltipHint(node, english);
    if (tooltip !== undefined) {
      const next = tooltip ?? (ours ? english : null);
      if (next !== null) this.writeTranslation(node, english, next);
      this.placedTexts.add(node);
      return;
    }
    // The title of an Account Pooler's dialog that names an account
    // ("Remove <label>?"), and a usage notice that names a machine
    // ("<machine> is offline. …"), and the title and the button of a
    // provider's notice in the compose area ("Pi not installed", "Install
    // Pi"): by the place's name hints only. First:
    // on a phone the dialog is a drawer labelled by its title, which reads
    // like a group's touch sheet (`sheetTitle`). The details dialog's
    // "Last used" with a machine ("3h ago · Server"): the time by its own
    // entries, the machine as written.
    let placed = this.accountDialogTitle(node, english);
    if (placed === undefined) placed = this.accountLastUsed(node, english);
    // A recent thread's line on a phone: bb's time after the names (#451).
    if (placed === undefined && node.parentElement !== null && dom.matches(node.parentElement, RECENT_THREAD_LINE_TEXT)) {
      placed = this.recentThreadLine(node, node.parentElement, english);
    }
    if (placed === undefined) placed = this.usageNotice(node, english);
    if (placed === undefined) placed = this.providerNotice(node, english);
    if (placed === undefined) placed = this.skillText(node, english);
    if (placed === undefined) placed = this.marketplaceText(node, english);
    // Commands' titles bb joined into one text under Settings → Keyboard
    // shortcuts (#480), each by its own exact entry.
    if (placed === undefined) placed = this.commandTitles(node, english);
    // The timeline's notice of a disconnected machine and an item of a
    // menu or a palette that names an app or a server (#353).
    if (placed === undefined) placed = this.namedText(node, english);
    // bb's Tasks provider's item's subtitle in the mention menu: the
    // tracker project as written, the status by its entry (#312).
    if (placed === undefined) placed = this.mentionTaskSubtitle(node, english);
    if (placed !== undefined) {
      const next = placed ?? (ours ? english : null);
      if (next !== null) this.writeTranslation(node, english, next);
      this.placedTexts.add(node);
      return;
    }
    const title = this.sheetTitle(node);
    if (title !== null) {
      this.writeSheetTitle(title);
      return;
    }
    this.placedTexts.delete(node);
    // A usage window's short name ("5h") and time left ("2h 33m"): by the
    // panel's own entries (usage-panel.ts), which nothing else reads ("2m"
    // is two million tokens elsewhere). A short name they do not give
    // ("Current session") is a label like any other. Looked at again
    // wherever bb moves it.
    const usage = this.usageText(node, english);
    if (usage !== null) {
      this.writeTranslation(node, english, usage);
      this.placedTexts.add(node);
      return;
    }
    // A time in the GitHub plugin's column "Updated" ("12h ago"): the
    // language's short form for that narrow column (#254), where it has
    // one; the same time anywhere else keeps the general template. Looked
    // at again wherever bb moves it.
    const listTime = this.listTime(node, english);
    if (listTime !== null) {
      this.writeTranslation(node, english, listTime);
      this.placedTexts.add(node);
      return;
    }
    // bb's own label in its path component ("Open file", "Show full diff"),
    // between the marks that keep a path from reading as a label: the
    // label is translated inside the marks, only where the button's
    // `title`, the path, is no file or folder named like it
    // (`pathComponentLabel`). Looked at again wherever bb moves it.
    const pathLabel = this.pathLabel(node, english);
    if (pathLabel !== null) {
      const output = resolveValue(this.dictionary, pathLabel, this.templates, this.contextAt(node, node.parentElement)).output;
      const next = output === null ? (ours ? english : null) : `${PATH_MARK}${output}${PATH_MARK}`;
      if (next !== null) this.writeTranslation(node, english, next);
      this.placedTexts.add(node);
      return;
    }
    if (this.translateRow(node, english)) return;

    // A label of ours that needs no translation in its new place gets its
    // English back. A note's is given back as bb's (`giveBack`): it reads
    // as a note only where it is, and moved on it is read afresh.
    const label = this.labelText(node, english);
    // So is one in a timeline row of one piece that no lead tells (#358,
    // #378, #380): moved back where a template reads it, it is read anew.
    if (label.output === null && ours && (this.usageNote(node.parentElement) || this.onePiece(node.parentElement) !== null)) {
      this.giveBack(node);
      return;
    }
    const next = label.output ?? (ours ? english : null);
    if (next === null) {
      // An entry that keeps the label English is not a missing string.
      if (!label.known) this.recordMissing(english, node.parentElement, false);
      return;
    }
    this.writeTranslation(node, english, next);
  }

  /**
   * What the text `node` (`english` as bb wrote it) shows as a label of its
   * own, where it is: the dictionary's entry, a context entry or a template
   * (`output`, edge whitespace kept), or `null` to show the English, also
   * for the name of a third-party plugin where it shows that plugin.
   * `known`: an entry reads the label, also one that keeps it English.
   */
  private labelText(node: Text, english: string): { readonly output: string | null; readonly known: boolean } {
    const parent = node.parentElement;
    // An account's note in the usage views holds a message as it comes, a
    // provider's own too, and so does a paragraph of bb 0.43's usage panel:
    // only an entry of the whole note reads it, never a template nor the
    // entry of its words without the last mark (#219).
    const note = this.usageNote(parent);
    // A developer plugin's own words stay English (#160, #350): only an
    // exact entry, a label it shares with bb, reads them there.
    // A timeline row of one piece with a leading icon, a work summary's of
    // one piece, a warning's or an error's has no lead to tell an agent's
    // or a provider's words from bb's label (#358, #378, #380): exact
    // entries only (a place's own are read before, `namedText`).
    const templates = note || developerPlugin(parent) || (parent !== null && this.onePiece(parent) !== null) ? null : this.templates;
    const resolution = resolveValue(this.dictionary, english, templates, this.contextAt(node, parent));
    if (note && !((resolution.via === "exact" || resolution.via === "context") && resolution.entry === resolution.key)) {
      return { output: null, known: false };
    }
    const output = this.keptThirdParty(resolution, node, parent) ? null : resolution.output;
    return { output, known: resolution.via !== undefined };
  }

  /**
   * Whether a translated text or hint stays as written because it is a
   * third party's: a discovered plugin name where bb shows it as the
   * plugin's (`showsPlugin`, #373), or a third-party plugin's description
   * read in part (#391, `describes` of plugin-names.ts): by a template, or
   * by the entry of the text without its trailing mark. An exact or context
   * entry of a whole description is one of bb's strings and translates it.
   * The user's own entry wins over both. Nothing is looked at for an
   * untranslated text; otherwise a set or two, and the DOM only for a name.
   */
  private keptThirdParty(resolution: Resolution, self: Node, element: Element | null): boolean {
    const rules = this.pluginNames;
    if (rules === null || resolution.output === null) return false;
    const described =
      (resolution.via === "template" || resolution.via === "punctuation") && rules.describes(resolution.key);
    const plugin = described || rules.size === 0 ? undefined : rules.get(resolution.key);
    if (!described && plugin === undefined) return false;
    if (rules.userEntry(resolution.entry)) return false;
    return described || this.showsPlugin(resolution.key, self, element, plugin);
  }

  /**
   * A note in the usage views, a provider's message as it comes among bb's
   * own (`USAGE_ACCOUNT_NOTE_SELECTOR`, and bb 0.43's paragraphs in the
   * usage panel: `USAGE_NOTICE_043_SELECTOR`).
   */
  private usageNote(element: Element | null): boolean {
    // Every note place is a paragraph: anything else is told without a selector.
    if (element === null || dom.localName(element) !== "p") return false;
    return dom.matches(element, USAGE_ACCOUNT_NOTE_SELECTOR) || dom.matches(element, USAGE_NOTICE_043_SELECTOR);
  }

  /** Shows `next` in `node`, whose English is `english`, unless it shows it already. */
  private writeTranslation(node: Text, english: string, next: string): void {
    if (next === node.data) return;
    // The English this write replaces, which bb may have changed since our
    // last one: what a condition reads and what turning off restores.
    // The pair is in place before the write: what the write sets off is
    // read against it (`settleWrite`).
    this.originalText.set(node, english);
    this.writtenText.set(node, next);
    this.touchedText.add(node);
    this.writeText(node, next);
  }

  private translateAttributes(element: Element, changedFile?: boolean): void {
    // No hint to read and none of ours to give back, on an element the walk
    // knows is no name a person gave: nothing to look up either (#402).
    // Elsewhere the look stays: asking whether a place is a name also notes
    // what a menu shows (`projectFilterByBb`).
    if (
      this.walkDepth > 0 &&
      this.clearOfNames.get(element) === this.pageEpoch &&
      !this.originalAttributes.has(element) &&
      !this.writtenAttributes.has(element) &&
      !hasTranslatableAttribute(element)
    ) {
      return;
    }
    // Hints of ours in a protected area, under translate="no" or on a name
    // a person gave get their English back (never in the prompt editor).
    // A message's action button is read in its column (#460), and a
    // changed file's `title` on its name (#457).
    const file = changedFile ?? this.changedFileTitle(element);
    if (this.hintsProtected(element) || this.keptAsWritten(element)) {
      // A changed file's name keeps its other hints as written (#457).
      this.restoreAttributes(element, file ? "title" : null);
      if (!file) return;
    }

    for (const attribute of TRANSLATABLE_ATTRIBUTES) {
      if (file && attribute !== "title") continue;
      const value = dom.attribute(element, attribute);
      // As for text: a hint bb wrote over (or removed) is bb's, and our own
      // value is looked at again only for a key with context entries or a
      // plugin name.
      const writtenValue = this.writtenAttributes.get(element)?.get(attribute);
      if (writtenValue !== undefined && writtenValue !== value) this.forgetAttribute(element, attribute);
      if (value === null) continue;
      const ours = writtenValue === value;
      const english = ours ? this.originalAttributes.get(element)?.get(attribute) : value;
      if (english === undefined || english === null) continue;
      // A hint that is a name or an agent's words while its element shows
      // bb's labels stays as bb wrote it, also one we translated before.
      const named = this.keptHint(element, attribute, english);
      // A name hint of ours is looked at again too: moved out of its place,
      // it gets its English back; so is one that holds a name where it is
      // now (`hintName`: an answer field's "Submit answer" moved into a
      // card whose question's short label is "Submit").
      // So is a usage window's hint (`usageHint`): moved into the usage
      // panel or out of it, it is read for where it is now.
      if (
        ours &&
        !named &&
        !this.dependsOnPlace(english) &&
        this.nameHints?.fits(english) !== true &&
        // So is a joined label of GitHub PR Status (#404): moved out of the
        // plugin's element, it is bb's again; and an update's hint (#437).
        !mayBePullRequestLabel(english) &&
        !mayBeUpdateHint(english) &&
        this.hintName(element, attribute, english) === null &&
        // The project button's hint is read again too: it may have held a
        // person's project's name before, which now is bb's choice with
        // the same English (`projectHintName`).
        !dom.matches(element, PROJECT_CONTROL) &&
        // So is a row's of the composer's mention menu: its icon tells
        // which label is a name, and bb may turn it in place.
        !dom.matches(element, MENTION_ROW) &&
        this.usageHinted.get(element)?.has(attribute) !== true &&
        !this.inUsageWindow(element, attribute) &&
        !developerPlugin(element) &&
        // A timeline row of one piece that no lead tells reads its `title`
        // as its piece (#358, #378, #380, #385): moved into one, or out of
        // one, the hint is read again.
        !(attribute === "title" && (this.onePieceRow(element) !== null || this.rowHinted.has(element))) &&
        // So is a queued message's system notice: its `title` reads as its
        // text, by its icon (#389), and moved out of one it is bb's again.
        !(attribute === "title" && (this.noticeHinted.has(element) || dom.matches(element, QUEUED_NOTICE)))
      ) {
        continue;
      }

      // A hint around the name its place shows: translated by the place's
      // name hints only, or not at all (`nameHint`); a usage window's hints
      // by the panel's frames only, as a whole, or not at all (`usageHint`).
      // A queued message's system notice: its `title` reads as its text
      // (#389, `queuedHint`).
      const queued = this.queuedHint(element, attribute, english);
      if (attribute === "title") {
        if (queued === undefined) this.noticeHinted.delete(element);
        else this.noticeHinted.add(element);
      }
      const usage = queued !== undefined ? undefined : this.usageHint(element, attribute, english);
      const mention = queued !== undefined || usage !== undefined ? undefined : this.mentionRowHint(element, attribute, english);
      let placed =
        queued !== undefined
          ? queued
          : usage !== undefined
            ? usage
            : mention !== undefined
              ? mention
              : this.nameHint(element, attribute, english);
      // A recent thread's line on a phone: its `title` as its text (#451).
      if (placed === undefined && attribute === "title" && dom.matches(element, RECENT_THREAD_LINE)) {
        placed = this.recentThreadLine(element, element, english);
      }
      // A timeline row's `title` that is its pieces whole, bb's duration
      // after them, which no entry reads whole: it says what the pieces
      // show (#451), an agent's words among them as written.
      if (placed === undefined) {
        const mirrored = this.rowTitleHint(element, attribute, english, named);
        if (mirrored !== undefined) {
          placed = mirrored;
          this.rowHinted.add(element);
        }
      }
      // A timeline row of one piece with a leading icon (#358): its `title`
      // reads as the piece does, bb's duration after it as written.
      if (placed === undefined && !named) {
        placed = this.onePieceRowHint(element, attribute, english);
        if (placed !== undefined) this.rowHinted.add(element);
      }
      let output: string | null;
      let missing = false;
      let missingText = english;
      if (placed !== undefined) {
        output = placed;
      } else {
        let resolution = resolveValue(
          this.dictionary,
          english,
          developerPlugin(element) || (attribute === "title" && this.onePieceRow(element) !== null) ? null : this.templates,
          this.contextAt(element, element),
        );
        // In the header of a group a person named (a section, a project, a
        // machine), in a machine's row in the settings and on the answer
        // field of a question (`hintName`), a hint that holds the name is
        // translated by a template that puts the name back whole, as bb
        // wrote it, or not at all: an entry for the whole label is bb's
        // wording for its own group ("Collapse Threads section", "Threads
        // actions"), and a shorter template would cut the name ("QA section
        // actions" of a project "QA section"). A label an entry knows is no
        // missing string, also where the name keeps the entry from it. The
        // user's own entry for the whole hint is the exception: it means
        // that label everywhere, a hint with a name too (#191).
        const known = resolution.via !== undefined;
        if (resolution.via !== undefined && !this.userEntry(resolution.entry)) {
          const name = this.hintName(element, attribute, english);
          if (name !== null && holdsWord(resolution.key, normalizeKey(name))) {
            resolution = this.wholeNameTemplate(english, name);
          }
        }
        // A work summary's hint that ends in bb's status of its steps is
        // translated in two parts, or not at all (`summaryStatusHint`); the
        // user's own entry for the whole hint still wins.
        const status =
          named || this.userEntry(resolution.entry) ? null : this.summaryStatusHint(element, attribute, english);
        // The child threads card's toggle while a child waits for an answer
        // holds the child's title and question after bb's words: translated
        // with both as written, or not at all (`childThreadsHint`, #270).
        const waiting =
          named || status !== null || this.userEntry(resolution.entry)
            ? undefined
            : this.childThreadsHint(element, attribute, english);
        output =
          status !== null
            ? status.output
            : waiting !== undefined
              ? waiting
              : named || this.keptThirdParty(resolution, element, element)
                ? null
                : resolution.output;
        // A hint of ours that is kept as bb wrote it goes back and is bb's
        // again: moved where it is a label, it is translated anew.
        if (named && ours) {
          this.forgetAttribute(element, attribute);
          if (english !== value) this.writeAttribute(element, attribute, english);
          continue;
        }
        missing = status !== null ? !status.known : waiting !== undefined ? waiting === null : !known && !named;
        if (status !== null) missingText = status.summary;
      }
      // A hint of ours that a timeline row of one piece keeps as bb wrote it
      // goes back and is bb's again (#358, #378, #380): moved back where a
      // template reads it, it is translated anew.
      if (output === null && ours && attribute === "title" && this.onePieceRow(element) !== null) {
        this.forgetAttribute(element, attribute);
        if (english !== value) this.writeAttribute(element, attribute, english);
        continue;
      }
      const next = output ?? (ours ? english : null);
      if (next === null) {
        if (missing) this.recordMissing(missingText, element, true);
        continue;
      }
      if (next === value) continue;

      let originals = this.originalAttributes.get(element);
      if (originals === undefined) {
        originals = new Map();
        this.originalAttributes.set(element, originals);
      }
      originals.set(attribute, english);

      let written = this.writtenAttributes.get(element);
      if (written === undefined) {
        written = new Map();
        this.writtenAttributes.set(element, written);
      }
      written.set(attribute, next);
      this.touchedAttributes.add(element);
      // After the pair: a custom element's callback that answers the write
      // by writing the hint itself makes it its own (`settleWrite`). One
      // that moved the element where hints keep bb's English (the prompt
      // editor, a message), or marked it, ends this pass over it and puts
      // back what is still ours: a marker's change is not queued.
      this.writeAttribute(element, attribute, next);
      if ((this.hintsProtected(element) || this.keptAsWritten(element)) && !(file && this.changedFileTitle(element))) {
        this.restoreAttributes(element);
        return;
      }
    }
  }

  /**
   * The translation of `english`, the hint `attribute` of `element`, when it
   * is a hint around the name its place shows; `undefined` for any other
   * hint.
   *
   * - The link over a thread's row ("Open <title>", "Open <title> (unsubmitted
   *   draft)") holds the thread's title: only the `thread` name hints
   *   translate it, an entry whose English with the title the row shows in
   *   place of `{name}` is the whole hint; never an exact key or a template
   *   ("Open settings" of a thread titled "settings"). `null` (English) when
   *   the row shows no title or no entry gives the hint. A title bb puts
   *   back has the link looked at again (`queueThreadLink`).
   * - In another place with a name (`namePlace`), a hint the place's
   *   entries give with that name ("New thread in <project>", "<machine>
   *   actions", "<plugin> actions"). Any other hint there ("Collapse <name>
   *   section", a section's "<name> section actions") goes the usual way,
   *   with the guard of `translateAttributes`; in a place whose hints all
   *   hold its name (`ONLY_NAME_HINTS`: a checkout's menu, an account's row,
   *   …) it stays English.
   *
   * A hint the user's own entries translate as a whole (`userLabel`) is
   * theirs, a label like any other, in every one of these places:
   * `undefined`, so it goes the usual way (#191).
   */
  private nameHint(element: Element, attribute: string, english: string): string | null | undefined {
    if (this.userLabel(element, element, english) || developerPlugin(element)) return undefined;
    if (dom.matches(element, THREAD_LINK)) {
      const title = threadTitle(element);
      return title === null ? null : (this.nameHints?.translate("thread", english, title) ?? null);
    }
    if (dom.matches(element, THREAD_SPLIT_MAP)) {
      const title = threadTitle(element);
      return title === null ? null : (this.nameHints?.translate("thread", english, title, title, this.labelValue) ?? null);
    }
    // A recent thread's link on a phone's home screen (#375, part 3): its
    // title, the text bb shows in the link, then the row's status after
    // " — ", bb's own in the language's words, a plugin's as written.
    if (dom.matches(element, PHONE_RECENT_THREAD)) {
      const title = dom.maybe.textContent(dom.querySelector(element, THREAD_TITLE)) ?? "";
      return title.trim().length === 0 ? null : (this.nameHints?.translate("thread", english, title, title, this.threadStatusLabel) ?? null);
    }
    // GitHub PR Status's labels that join a pull request's number, title or
    // branches with bb's words of its state (#404): read piece by piece on
    // the plugin's elements that bb writes them on, or English whole.
    if (attribute === "aria-label" || attribute === "title") {
      const kind = pullRequestLabelKind(element, attribute, english);
      if (kind !== null) return translatePullRequestLabel(kind, english, this.pullRequestWords(element));
    }
    // Settings → Updates: an action's button named by bb's state and the
    // action (#437), read piece by piece, or English whole.
    if (attribute === "aria-label" && isUpdateHint(element, english)) {
      const row = updateRowOf(element, (name) => this.englishTextOf(name, true, NAME_TEXT_LENGTH));
      return translateUpdateHint(english, this.updateHintWords(element), row);
    }
    // Only a hint with an entry's words needs its place looked up.
    if (this.nameHints === null || !this.nameHints.fits(english)) return undefined;
    // A label around one free value in a place of the table (#375).
    if (attribute === "aria-label" || attribute === "title") {
      const label = this.labelPlace(element, element, attribute, english);
      if (label !== undefined) return label;
    }
    const place = this.namePlace(element, attribute, english);
    if (place === null) return undefined;
    for (const names of place.names) {
      const shown = place.shown === undefined ? names : typeof names === "string" ? place.shown(names) : names.map(place.shown);
      const output = this.nameHints.translate(place.place, english, names, shown, this.placeLabel(place));
      if (output !== null) return output;
    }
    // A hint of a place whose hints all hold its name (a terminal's
    // machine, the warm worktrees, an account's row, …) has no other
    // reading: no other entry reads it.
    return ONLY_NAME_HINTS.has(place.place) ? null : undefined;
  }

  /**
   * A thread row's status after its title in a hint (#375, part 3): bb's
   * own status of its indicator (`THREAD_INDICATOR_LABELS`) by its exact
   * entry, any other (a plugin's own row status) as written.
   */
  private readonly threadStatusLabel = (value: string): string =>
    THREAD_INDICATOR_LABELS.has(value) ? (resolveValue(this.dictionary, value).output ?? value) : value;

  /**
   * The `{label}` a hint of `place` may hold, translated (`labelValue`):
   * the one the place tells (`NamedPlace.label`), or none, or any.
   */
  private placeLabel(place: NamedPlace): (value: string) => string | null {
    if (place.labelAsWritten === true) return (value) => value;
    const expected = place.label;
    if (expected === undefined) return this.labelValue;
    return (value) => (value === expected ? this.labelValue(value) : null);
  }

  /**
   * bb's own label that a name hint holds in its `{label}` ("41 installs",
   * "Built in" after a plugin's name on its install button), translated
   * like a template's `{label}` (patterns.ts): each piece between bb's
   * separators by an exact key or a template, a piece nothing translates
   * as bb wrote it.
   */
  private readonly labelValue = (value: string): string =>
    value
      .split(LABEL_SEPARATOR)
      .map((piece) => {
        const resolved = resolveValue(this.dictionary, piece, this.templates);
        return resolved.output ?? piece;
      })
      .join(LABEL_SEPARATOR);

  /**
   * The translation of `english`, a text of a tooltip (Radix's, in its
   * portal: the visible text and its copy for screen readers), when the
   * tooltip repeats the `aria-label` of its trigger and that hint holds the
   * name of its place (`nameHint`): the trigger's translation, or `null`
   * (English) where the hint stays English. A tooltip that says less than
   * its trigger ("Install <plugin>" over "Install <plugin> — 41 installs",
   * "Fork <skill>" over "Fork <skill> into a new bb skill") is a hint of
   * the trigger's place too, around the same name (`placeTooltip`).
   * `undefined` for any other text. The trigger is the element whose
   * `aria-describedby` names the tooltip's id, which Radix sets while the
   * tooltip is open.
   */
  private tooltipHint(node: Text, english: string): string | null | undefined {
    if (this.nameHints === null || !this.nameHints.fits(english)) return undefined;
    const parent = node.parentElement;
    const content = parent === null ? null : dom.closest(parent, TOOLTIP_CONTENT);
    const id = dom.maybe.id(dom.maybe.querySelector(content, TOOLTIP));
    if (id == null || id.length === 0) return undefined;
    const trigger = dom.documentQuerySelector(
      dom.ownerDocument(this.root) ?? document,
      `[aria-describedby~="${id.replace(/["\\]/g, "\\$&")}"]`,
    );
    if (trigger === null || dom.contains(content!, trigger)) return undefined;
    // A label around one free value in a place of the table, read in the
    // place of the tooltip's trigger (#375, part 3: the composer's reason a
    // send is blocked over the wrapper of its button, a list's search
    // button with its query), where the trigger's own hints are not kept as
    // written. A tooltip that repeats its trigger's hint reads below, as the
    // hint does.
    if (
      this.nameHints.labelRows(english, "tooltip").length > 0 &&
      !this.hintsProtected(trigger) &&
      !this.keptAsWritten(trigger) &&
      !developerPlugin(trigger)
    ) {
      const label = this.labelPlace(node, trigger, "tooltip", english);
      if (label !== undefined) return label;
    }
    const hint = this.englishAttribute(trigger, "aria-label");
    if (hint === null) return undefined;
    if (hint !== english) {
      // The user's own entry for the tooltip's text is theirs (#191).
      return this.userLabel(node, node.parentElement, english) ? undefined : this.placeTooltip(trigger, hint, english);
    }
    // The tooltip reads as its button: English where the button's hints
    // stay English (translate="no", a protected area, a name), even before
    // the button gets its English back in this pass; else a translation the
    // button shows, or the name hint the button gets. A message's action
    // button is read in its column (#460): its tooltip reads as it does.
    if (
      this.hintsProtected(trigger) ||
      this.keptAsWritten(trigger) ||
      this.keptHint(trigger, "aria-label", hint)
    ) {
      return null;
    }
    const shown = dom.attribute(trigger, "aria-label");
    if (shown !== hint) return shown;
    return this.nameHint(trigger, "aria-label", hint);
  }

  /**
   * The translation of `english`, the text of a tooltip whose trigger's
   * hint `hint` holds the name of its place, when the place's entries give
   * the tooltip around the same name: "Install <plugin>" over a catalog
   * card's install button ("Install <plugin> — 41 installs"), "Fork
   * <skill>" over a skill card's button. `null` (English) where the
   * trigger's hints stay as bb wrote them (a protected area, a name);
   * `undefined` for a tooltip no entry of the place gives, which goes the
   * usual way.
   */
  private placeTooltip(trigger: Element, hint: string, english: string): string | null | undefined {
    if (
      this.hintsProtected(trigger) ||
      this.keptAsWritten(trigger) ||
      this.keptHint(trigger, "aria-label", hint)
    ) {
      return null;
    }
    if (!this.nameHints!.fits(hint)) return undefined;
    const place = this.namePlace(trigger, "aria-label", hint);
    if (place === null) return undefined;
    for (const names of place.names) {
      const shown = place.shown === undefined ? names : typeof names === "string" ? place.shown(names) : names.map(place.shown);
      const output = this.nameHints!.translate(place.place, english, names, shown, this.placeLabel(place));
      if (output !== null) return output;
    }
    return undefined;
  }

  /**
   * The title of the sheet a project's group in the sidebar opens on a
   * touch screen ("<project> actions", the sheet's `aria-labelledby`) that
   * holds `node`: bb renders it as `{name} actions`, the name and bb's words
   * in texts of their own, so the title is read and written whole. Its
   * texts, each one's English, and the translation as the group's menu
   * button reads (`groupSheetName`), or `null` (English) when no entry gives
   * it. `null` for any other text, and for a title that reads no name hint.
   */
  private sheetTitle(
    node: Text,
  ): { readonly texts: readonly Text[]; readonly english: readonly string[]; readonly translation: string | null } | null {
    if (this.nameHints === null) return null;
    const title = node.parentElement;
    // Any text's parent: it may be a form (`dom`).
    const sheet = title === null ? null : dom.closest(title, GROUP_SHEET);
    if (title === null || sheet === null || dom.id(title).length === 0 || dom.attribute(sheet, "aria-labelledby") !== dom.id(title)) {
      return null;
    }
    const texts: Text[] = [];
    for (const child of dom.childNodes(title)) {
      if (dom.nodeType(child) !== Node.TEXT_NODE) return null;
      texts.push(child as Text);
    }
    const english = texts.map((text) => this.englishOf(text));
    const whole = english.join("");
    if (!this.nameHints.fits(whole)) return null;
    // The user's own entry for the whole title is theirs, as on the menu
    // under it (`nameHint`, #191).
    if (this.userLabel(node, title, whole)) {
      return { texts, english, translation: resolveValue(this.dictionary, whole, null, this.contextAt(node, title)).output };
    }
    const name = this.groupSheetName(sheet, whole);
    // Without a group's name the title is one of bb's own ("Pinned
    // actions", "Personal actions") only as an exact key; no template
    // splits it, the words around a name being a name's (a machine called
    // "QA section"). A sheet the page's one open menu button opened says
    // what that button says, a person's name in it as written, before
    // any exact entry ("Pinned actions" of a machine named "Pinned"):
    // `openTriggerHint`, #451.
    const translation =
      name !== null
        ? this.nameHints.translate("group", whole, name)
        : this.titleBesideTrigger(whole, node, title);
    return { texts, english, translation };
  }

  /**
   * A sheet's title without a group's name (`sheetTitle`): what its open
   * menu button says (`openTriggerHint`), English where that button stays
   * English; without such a button, bb's own title by its exact entry.
   */
  private titleBesideTrigger(whole: string, node: Text, title: Element): string | null {
    const trigger = this.openTriggerHint(whole);
    return trigger !== undefined ? trigger : resolveValue(this.dictionary, whole, null, this.contextAt(node, title)).output;
  }

  /**
   * The translation of `title`, bb's English title of a drawer that a
   * menu opens in on a touch screen (index `vL`'s `mobileTitle`, the
   * `srLabel` of the drawer: "Workflows actions" on a plugin's page,
   * "<machine> actions" in Settings → Machines), where it repeats the hint
   * of the menu's button that opened it (#451): the page's one open menu
   * button (`OPEN_MENU_TRIGGER`) whose `aria-label` as bb wrote it is
   * `title`. The drawer says what the button says: its translation where
   * the button shows one (the name of its place kept as written), else
   * `null` (English: the button's hint stays English, a name);
   * `undefined` where no such button is open. The button's hints are read
   * first: it may come after the drawer in the page. The drawer is read
   * again when the open menu buttons or their hints change (`drawersDue`).
   */
  private openTriggerHint(title: string): string | null | undefined {
    const document = dom.ownerDocument(this.root) ?? globalThis.document;
    const open = [...dom.documentQuerySelectorAll(document, OPEN_MENU_TRIGGER)];
    if (open.length !== 1 || this.englishAttribute(open[0]!, "aria-label") !== title) return undefined;
    // The button may come after the drawer in the page: its hints are read first.
    this.translateAttributes(open[0]!);
    const shown = dom.attribute(open[0]!, "aria-label");
    return shown === null || shown === title ? null : shown;
  }

  /**
   * Writes a sheet's title (`sheetTitle`): the translation into its first
   * text and the others emptied, or every text's English back.
   */
  private writeSheetTitle(title: NonNullable<ReturnType<Translator["sheetTitle"]>>): void {
    title.texts.forEach((text, index) => {
      this.forgetOverwrittenText(text);
      if (title.translation === null) this.restoreText(text);
      else this.writeTranslation(text, title.english[index]!, index === 0 ? title.translation : "");
      this.placedTexts.add(text);
    });
  }

  /**
   * The name of the project or the machine whose group in the sidebar opened
   * `sheet`, the drawer of its actions on a touch screen (bb 0.52's thread
   * list), exactly as the group's header shows it. A project's sheet has one
   * menu item to the project's settings, which names it; `null` for
   * Personal (bb's) and while the sidebar does not show the group. A
   * machine's sheet names nothing: with its English `title` ("<machine>
   * actions"), it is the machine's when the menu button of a machine's
   * group is the sidebar's one open menu and has that title as its hint
   * (`openMachineSheetName`). `null` for any other sheet.
   */
  private groupSheetName(sheet: Element, title?: string): string | null {
    const id = sheetProjectId(sheet);
    if (id === null) return title === undefined ? null : this.openMachineSheetName(title);
    if (id === PERSONAL_PROJECT) return null;
    const label = [...dom.documentQuerySelectorAll(dom.ownerDocument(this.root) ?? document, PROJECT_GROUP_NAME)].find(
      (found) => dom.maybe.attribute(dom.closest(found, PROJECT_GROUP), "data-sidebar-project-id") === id,
    );
    const group = label === undefined ? null : personNamedGroup(label);
    return group === null || this.namedByBb(group.label) ? null : group.name;
  }

  /**
   * The machine whose group's actions a sheet titled `title` (bb's English)
   * shows: the menu button of a machine's group in the sidebar
   * (`MACHINE_GROUP`) is open, the only open menu button there, and its
   * hint as bb wrote it is `title`; the machine's name as the group's
   * header shows it (`personNamedGroup`). `null` otherwise, and for a name
   * that is bb's own ("Unknown machine").
   */
  private openMachineSheetName(title: string): string | null {
    const document = dom.ownerDocument(this.root) ?? globalThis.document;
    const open = [...dom.documentQuerySelectorAll(document, `[data-sidebar="sidebar"] ${OPEN_MENU_TRIGGER}`)];
    if (open.length !== 1 || dom.closest(open[0]!, MACHINE_GROUP) === null) return null;
    if (this.englishAttribute(open[0]!, "aria-label") !== title) return null;
    const group = personNamedGroup(open[0]!);
    return group === null || this.namedByBb(group.label) ? null : group.name;
  }

  /**
   * The hint `attribute` of `element` as bb wrote it: the English under a
   * translation of ours, or the value itself.
   */
  private englishAttribute(element: Element, attribute: string): string | null {
    const value = dom.attribute(element, attribute);
    if (value === null) return null;
    const ours = this.writtenAttributes.get(element)?.get(attribute) === value;
    return ours ? (this.originalAttributes.get(element)?.get(attribute) ?? value) : value;
  }

  /**
   * The place with a name that `element` (with its hint `attribute`) is
   * in, and the names the place shows, exactly as bb wrote them; `null`
   * elsewhere, and where the name is bb's own ("Unknown machine", the
   * Personal project, bb's "Threads"). A place that gives `shown` is one of
   * name-hints.ts `SHOWN_NAME_PLACES` (the live check reads it so, #452).
   *
   * - `group`: the header of a sidebar group a person named
   *   (`personNamedGroup`), and the menu of the sheet a project's group
   *   opens on a touch screen (`groupSheetName`).
   * - `machine`: a machine's row in Settings → Machines (`[data-machine-row]`):
   *   its link "Open <name>" and its menu "<name> actions".
   * - `machine-token`: the Rotate button of a machine's row in the Account
   *   Pooler's "Machine tokens" list (`machineTokenName`, #320).
   * - `project`: a project's row in Settings → Projects (`[data-project-row]`):
   *   its link "Open <name> settings", its menu "<name> actions" and the
   *   handle before it, "Reorder <name>".
   * - `machine`, `project`: the menu in the header of a machine's or a
   *   project's settings page (`settingsPageName`).
   * - `folder`: an extra folder's row on a project's settings page
   *   (`folderRowPath`).
   * - `checkout`: the menu of a machine's checkout on a project's settings
   *   page, "<machine> checkout actions" (`checkoutMachine`); the row's
   *   badge tells it from a folder's (`CHECKOUT_BADGE`).
   * - `plugin`: the header of a plugin's page (`pluginPageName`), a plugin's
   *   card in the catalog (any of its buttons), its row among an author's
   *   plugins and its row in the banner of plugins that are not running
   *   (`pluginItemName`), the first-run guide's plugin cards too, and the
   *   switch of a plugin's settings (`pluginSettingsSwitch`); `shown` gives
   *   the plugin's name as the page shows it, also for a switch that holds
   *   the plugin's id (#246).
   * - `terminal`: the `title` of the machine a terminal starts on, its
   *   value or its menu's button (`terminalMachine`).
   * - `warm-worktrees`: a count menu or a folder's checkbox of a project's
   *   warm worktrees (`warmWorktreeNames`), with the project's name, the
   *   machine's and the folder's.
   * - `account`: an account's row in the Account Pooler (`accountRowName`).
   * - `connection`: an MCP connection's row (`connectionRowName`).
   * - `skill`: the menu in the header of a skill's page (`resourcePageName`)
   *   and the buttons of a skill's card in the registry (`skillCardName`),
   *   its placeholder card (`skillLoadingName`) and a skill's badge
   *   (`skillBadgeNames`, its providers a `{label}` kept as written, #245).
   * - `automation`: an automation's row and the menu in the header of its
   *   page (`automationName`).
   * - `csv`: the `aria-label` of a CSV file's table in its preview
   *   (`CSV_TABLE`, `CSV_TABLE_HINT`), the file's name read from the hint.
   * - `marketplace`: a plugin marketplace's row in Settings → Plugin
   *   marketplaces (`marketplaceRowName`).
   * - `sortable`: the handle of a row in a list sorted by dragging
   *   (`sortableLabel`), its label read from the row, or from the hint for
   *   the footer's own icons; `shown` gives the label as the row shows it
   *   (`shownLabel`).
   * - `provider-notice`: the `section` around a provider's notice in the
   *   compose area, named by the notice's title (`providerNoticeName`).
   *
   * `names` lists what the hint may hold, each a name or the names of a
   * hint with several, in order.
   */
  private namePlace(element: Element, attribute: string, english: string): NamedPlace | null {
    // The close button of a panel's tab and its context menu (#359), the
    // fold button of a card, the answer field of a question and a queued
    // message's sender (#353): their hints hold the name their place shows
    // beside them.
    if (attribute === "aria-label") {
      const tab = this.panelTabLabel(element, english) ?? this.tabActionsLabel(element, english);
      if (tab !== null) return { place: "panel-tab", names: [tab.name], shown: (name) => this.shownLabel(name, tab.label) };
      // A tab's context menu whose tab is not on the page: still the
      // place's, so no other entry reads its hint (`ONLY_NAME_HINTS`).
      if (english.endsWith(TAB_ACTIONS_SUFFIX) && dom.matches(element, TAB_ACTIONS_MENU)) return { place: "panel-tab", names: [] };
      const card = this.cardTitle(element, english);
      if (card !== null) return { place: "card", names: [card.name], shown: (name) => this.shownLabel(name, card.label) };
      const answer = this.answerFieldLabel(element, english);
      if (answer !== null) return { place: "answer-field", names: [answer] };
    } else if (attribute === "title") {
      const sender = this.queuedSender(element, english);
      if (sender !== null) return { place: "queued-sender", names: [sender.name], shown: sender.shown };
      // The approval card's title of a tool call without a reason (#379).
      const tool = this.cardToolName(element, english);
      if (tool !== null) return { place: "tool-row", names: [tool] };
      // A provider's tab in the usage panel with bb's warning in its
      // `title` (provider-usage `ft`): the provider's name is the tab's
      // `aria-label`, as bb wrote it.
      if (dom.matches(element, USAGE_PROVIDER_TAB_SELECTOR)) {
        const provider = this.originalAttribute(element, "aria-label");
        return provider === null ? { place: "usage-tab", names: [] } : { place: "usage-tab", names: [provider] };
      }
    }
    // A provider's notice in the compose area: the section bb names by the
    // notice's title, "<provider> not installed".
    if (attribute === "aria-label" && dom.localName(element) === "section") {
      const alert = dom.querySelector(element, ':scope > [role="alert"]');
      const notice = alert === null ? null : this.providerNoticeName(alert);
      if (notice !== null && english === notice.title) return { place: "provider-notice", names: [notice.name] };
    }
    // A CSV file's table: bb's hint is the file's name and its own words
    // after it, so the name is the hint without them.
    if (attribute === "aria-label" && english.endsWith(CSV_TABLE_HINT) && dom.matches(element, CSV_TABLE)) {
      const name = english.slice(0, -CSV_TABLE_HINT.length);
      return name.trim().length === 0 ? null : { place: "csv", names: [name] };
    }
    const group = personNamedGroup(element);
    if (group !== null) return this.namedByBb(group.label) ? null : { place: "group", names: [group.name] };
    const sheet = dom.parentMatches(element, GROUP_SHEET) ? this.groupSheetName(dom.parent(element)!) : null;
    if (sheet !== null) return { place: "group", names: [sheet] };
    if (dom.closest(element, MACHINE_ROW) !== null) {
      const machine = machineRowName(element, attribute);
      return machine === null || this.namedByBb(machine.label) ? null : { place: "machine", names: [machine.name] };
    }
    const token = attribute === "aria-label" ? this.machineTokenName(element) : null;
    if (token !== null) return { place: "machine-token", names: [token] };
    const project = this.projectRowName(element);
    if (project !== null) return { place: "project", names: [project] };
    const page = this.settingsPageName(element);
    if (page !== null) return { place: page.place, names: [page.name] };
    const checkout = attribute === "aria-label" ? this.checkoutMachine(element) : null;
    if (checkout !== null) return { place: "checkout", names: [checkout] };
    const folder = this.folderRowPath(element);
    if (folder !== null) return { place: "folder", names: [folder] };
    const plugin =
      this.pluginPageName(element, english) ??
      (attribute === "aria-label" ? (this.pluginItemName(element, english) ?? this.pluginSettingsSwitch(element)) : null);
    if (plugin !== null) {
      // A switch that names the plugin by its id ("Enable account-pool",
      // #246) says the plugin's name as its card or page shows it.
      const id = plugin.id;
      const names = id === undefined || plugin.names.includes(id) ? plugin.names : [...plugin.names, id];
      const title = id === undefined ? null : this.englishTextOf(plugin.heading, true, NAME_TEXT_LENGTH);
      return {
        place: "plugin",
        names,
        shown: (name) => this.shownPluginName(name === id && title !== null ? title : name, plugin.heading),
      };
    }
    const machine = this.terminalMachine(element, attribute);
    if (machine !== null) return { place: "terminal", names: [machine] };
    const pool = this.warmWorktreeNames(element, attribute);
    if (pool !== null) return { place: "warm-worktrees", names: [pool] };
    if (attribute !== "aria-label") return null;
    const usage = this.usageMachineNames(element, english);
    if (usage !== null) return { place: "usage-machine", names: usage };
    const account = this.accountRowName(element);
    if (account !== null) return { place: "account", names: [account] };
    const connection = this.connectionRowName(element);
    if (connection !== null) return { place: "connection", names: [connection] };
    const skill = this.resourcePageName(element, SKILLS) ?? this.skillCardName(element) ?? this.skillLoadingName(element);
    if (skill !== null) return { place: "skill", names: [skill] };
    const badge = this.skillBadgeNames(element, english);
    if (badge !== null) return { place: "skill", names: badge, labelAsWritten: true };
    const path = this.skillPathName(element, english);
    if (path !== null) return { place: "skill", names: [path] };
    const automation = this.automationName(element);
    if (automation !== null) return { place: "automation", names: [automation], label: this.lifecycleReason(element, english) };
    const marketplace = this.marketplaceRowName(element);
    if (marketplace !== null) return { place: "marketplace", names: [marketplace] };
    const sortable = this.sortableLabel(element, english);
    if (sortable !== null) {
      return { place: "sortable", names: [sortable.name], shown: (name) => this.shownLabel(name, sortable.label) };
    }
    return null;
  }

  /**
   * The translation of `english`, a label bb builds around one free value
   * in a place of the table (name-hints.ts `LABEL_PLACES`, #375): `self` is
   * its text (`holder` "text", or "tooltip" for a tooltip's text) or the
   * element whose hint it is, `element` the label's element (a tooltip's
   * trigger). The place is the first row whose element `element` is (a
   * text its only child, unless the row's text is a `piece`) and whose
   * `told` words stand beside it, read as bb's English, with the value the
   * label holds (`labelTold`). There the user's own entry for the whole
   * label is theirs (`undefined`, the usual way, #191); else the place's
   * entry with the value read from the label by its words (`readLabel`) and
   * kept as written, or `null` (English): no other entry reads a label
   * there, an exact one neither (a machine named "Machine" keeps its name
   * in "Machine is paused", an entry of bb's own words elsewhere).
   * `undefined` where the label is in no such place.
   */
  private labelPlace(self: Node, element: Element, holder: LabelHolder, english: string): string | null | undefined {
    if (this.nameHints === null) return undefined;
    for (const row of this.nameHints.labelRows(english, holder)) {
      // Any text's parent: it may be a form (`dom`).
      if (holder === "text" && row.piece !== true && dom.childNodes(element).length !== 1) continue;
      if (!dom.matches(element, row.element)) continue;
      const reading = readLabel(row, english);
      if (!toldOf(row).every((told) => this.labelTold(element, told, reading?.names ?? []))) continue;
      if (this.userLabel(self, element, english)) return undefined;
      // bb's own value in the place (a built-in registration's title): the
      // label is bb's own words and reads their exact entry ("Composer crashed").
      if (
        reading !== null &&
        row.own !== undefined &&
        reading.names.every((name) => row.own!.includes(name)) &&
        resolveValue(this.dictionary, english, null, this.contextAt(self, element)).output !== null
      ) {
        return undefined;
      }
      if (reading === null) return null;
      const shown = row.shown === undefined ? reading.names : reading.names.map((name) => this.bundledPluginName(name));
      return this.nameHints.translate(row.place as NamePlace, english, reading.names, shown) ?? null;
    }
    return undefined;
  }

  /**
   * How a joined label of GitHub PR Status at `element` reads its pieces
   * (#404, pull-request-labels.ts): bb's words by their exact or context
   * entry where they stand ("Open" there is the state), the heads and the
   * attention labels around a branch by their name hints.
   */
  /**
   * How the language says the pieces of an update's hint on `element`
   * (update-hints.ts, #437): bb's words by their exact or context entry
   * there, the actions around names by the place's entries.
   */
  private updateHintWords(element: Element): UpdateHintWords {
    const context = this.contextAt(element, element);
    return {
      word: (english) => resolveValue(this.dictionary, english, null, context).output,
      hint: (english, names) => this.nameHints?.translate(UPDATE_ACTION_PLACE as NamePlace, english, names) ?? null,
    };
  }

  private pullRequestWords(element: Element): PullRequestWords {
    const context = this.contextAt(element, element);
    return {
      word: (english) => resolveValue(this.dictionary, english, null, context).output,
      hint: (place, english, name, label) => this.nameHints?.translate(place as NamePlace, english, name, name, label) ?? null,
    };
  }

  /**
   * `name`, a plugin bb bundles, as its row on the Plugins page shows it:
   * its exact entry (the glossary's plugin names, "Theme Preview" →
   * «Предпросмотр темы»), or as written where none knows it; so is a label
   * of bb's own beside a label of the table (`LabelPlace.shown`, a catalog
   * shelf's heading).
   */
  private bundledPluginName(name: string): string {
    const resolution = resolveValue(this.dictionary, name);
    return resolution.output ?? name;
  }

  /**
   * Whether bb's words of `told` stand beside `element`, a label's element
   * in a place of the table (#375): an element `told.at` in its closest
   * `told.scope`, not the label's own nor one around it, whose whole text read
   * as bb's English (our translations under it read as their originals) is
   * one of `told.english` with `names`, the values the label holds; with
   * `told.absent`, whether none is.
   */
  private labelTold(element: Element, told: LabelTold, names: readonly string[]): boolean {
    const scope = dom.closest(element, told.scope);
    if (scope === null) return told.absent === true;
    // The scope and what bb's words stand in may be forms (`dom`).
    for (const candidate of dom.querySelectorAll(scope, told.at)) {
      if (dom.contains(candidate, element)) continue;
      const text = this.englishTextOf(candidate, true, TOLD_TEXT_LENGTH).trim();
      if (text.length > 0 && told.english.some((english) => toldHolds(english, names, text))) return told.absent !== true;
    }
    return told.absent === true;
  }

  /**
   * The translation of `english`, a text bb writes around a name in one
   * place (#353), by the place's name hints only, the name read from the
   * text itself (`namedTextPlace`): the notice at the end of a thread's
   * timeline while its machine is disconnected (`host-notice`), and the
   * whole label of a menu's item that opens something in an app or a
   * viewer, or of the command palette's action that switches to a server
   * (`menu-item`). `null` (English) where no entry gives it; `undefined`
   * for any other text, and for one the user's own entries translate as a
   * whole.
   */
  private namedText(node: Text, english: string): string | null | undefined {
    const parent = node.parentElement;
    if (parent === null || this.nameHints === null || developerPlugin(parent)) return undefined;
    // A warning's, an error's or a diagnostic event's message (#380,
    // #385): by an entry of `notice-row` for that row, the values read from
    // the message, where no exact entry reads it whole (the user's own
    // included).
    const notice = noticeRowOf(this.onePiece(parent));
    if (notice !== null) {
      if (this.userLabel(node, parent, english)) return undefined;
      if (resolveValue(this.dictionary, english, null, this.contextAt(node, parent)).via !== undefined) return undefined;
      return this.noticeText(english, notice) ?? undefined;
    }
    // The states on the second line of GitHub PR Status's tooltip (#404),
    // piece by piece, or English whole.
    const pullRequest = pullRequestLabelKind(parent, "text", english, dom.firstChild(parent) === node, (text) => this.englishOf(text));
    if (pullRequest !== null) {
      return this.userLabel(node, parent, english) ? undefined : translatePullRequestLabel(pullRequest, english, this.pullRequestWords(parent));
    }
    if (!this.nameHints.fits(english)) return undefined;
    // A label around one free value in a place of the table (#375).
    const label = this.labelPlace(node, parent, "text", english);
    if (label !== undefined) return label;
    const found = this.namedTextPlace(node, parent, english);
    if (found === null || this.userLabel(node, parent, english)) return undefined;
    return this.nameHints.translate(found.place, english, found.name);
  }

  /**
   * The translation of `english`, commands' titles bb joined with ", "
   * under Settings → Keyboard shortcuts (#480, command-titles.ts), each by
   * its own exact entry, a title without one as written; `null` (English)
   * where none has one. `undefined` for any other text: one that is not
   * between bb's words of those lines in a paragraph
   * (`COMMAND_TITLE_PLACES`), and one the user's own entries translate as a
   * whole.
   */
  private commandTitles(node: Text, english: string): string | null | undefined {
    const parent = node.parentElement;
    if (parent === null || dom.localName(parent) !== "p") return undefined;
    const place = commandTitlePlace(this.siblingPiece(node, "before"), this.siblingPiece(node, "after"));
    if (place === null || this.userLabel(node, parent, english)) return undefined;
    return translateCommandTitles(english, (title) => resolveValue(this.dictionary, title).output, place === "list");
  }

  /**
   * bb's English of the text right before or right after `node` among its
   * siblings, normalized like a key, whitespace-only texts skipped; `null`
   * where an element or nothing stands there.
   */
  private siblingPiece(node: Text, side: "before" | "after"): string | null {
    const next = side === "before" ? dom.previousSibling : dom.nextSibling;
    for (let sibling = next(node); sibling !== null; sibling = next(sibling)) {
      if (!dom.isText(sibling)) return null;
      const key = normalizeKey(this.englishOf(sibling));
      if (key.length > 0) return key;
    }
    return null;
  }

  /** Whether `english` has the words of a text place's label (`namedTextPlace`), whatever the place. */
  private mayBeNamedText(english: string): boolean {
    if (this.nameHints === null) return false;
    if (mayBePullRequestLabel(english)) return true;
    if (this.nameHints.labelRows(english, "text").length > 0 || this.nameHints.labelRows(english, "tooltip").length > 0) return true;
    if (
      !english.endsWith(HOST_DISCONNECTED) &&
      !MENU_ITEM_LEADS.some(([word]) => english.startsWith(word)) &&
      !TOOL_NAME_LEADS.some((word) => english.startsWith(word))
    ) {
      return false;
    }
    return this.nameHints.fits(english);
  }

  /**
   * Which place's name hints read the text `node` (`english` as bb wrote
   * it) in `parent`, and the name it holds (`namedText`):
   *
   * - `host-notice`: the notice of a disconnected machine
   *   (`HOST_NOTICE`), "<machine> disconnected"; the machine's name there
   *   wins over any entry of the whole text (a machine named "Terminal" is
   *   no "Terminal disconnected" of bb's), but bb's own "Host
   *   disconnected" for a thread without a machine.
   * - `menu-item`: the whole label of a menu's item after "Open in " or
   *   "Open with " (an app's or a viewer's name), or of a command palette's
   *   action after "Switch to " (a server's name), read from the item's
   *   English. An exact entry of the label is bb's own wording there ("Open
   *   with built-in preview"), and so is a template of a label of bb's
   *   that begins with the same words ("Open in editor ({name})").
   * - `tool-row`: the label a provider builds from a tool's name, the
   *   first piece of the tool's row in the timeline (#358,
   *   `toolRowName`): "Running <tool>", "Ran <tool>"; and the title of the
   *   approval card of the tool's call without a reason, and the prompt
   *   beside it in a parent's panel of its child, "Running <tool>" for the
   *   tool the card asks for (#379, `cardToolName`).
   *
   * `null` for any other text.
   */
  private namedTextPlace(node: Text, parent: Element, english: string): { readonly place: NamePlace; readonly name: string } | null {
    // Any text's parent: it may be a form (`dom`).
    if (english.endsWith(HOST_DISCONNECTED) && dom.childNodes(parent).length === 1 && dom.matches(parent, HOST_NOTICE)) {
      const name = english.slice(0, -HOST_DISCONNECTED.length);
      return name.trim().length === 0 || name === HOST_FALLBACK ? null : { place: "host-notice", name };
    }
    if (dom.childNodes(parent).length === 1) {
      const tool = this.toolRowName(parent, english) ?? this.cardToolName(parent, english);
      if (tool !== null) return { place: "tool-row", name: tool };
    }
    const lead = MENU_ITEM_LEADS.find(([word]) => english.startsWith(word));
    if (lead === undefined) return null;
    const item = dom.closest(parent, lead[1]);
    if (item === null || normalizeKey(this.englishTextOf(item, true, NAME_TEXT_LENGTH)) !== normalizeKey(english)) return null;
    const name = english.slice(lead[0].length);
    if (name.trim().length === 0) return null;
    const own = resolveValue(this.dictionary, english, this.templates);
    if (own.via === "exact" || own.via === "context") return null;
    if (own.via !== undefined && own.template?.split("|").some((spelling) => spelling.startsWith(lead[0]))) return null;
    return { place: "menu-item", name };
  }

  /**
   * The tool's name in `english`, the text of `piece` as bb wrote it, where
   * it is the label a provider built from the tool's name (#358, bb 0.52
   * thread-detail `Bf`: "Running <tool>", "Ran <tool>", `TOOL_NAME_LEADS`)
   * as the first piece of the tool's row in the timeline: before the
   * provider's title of the call (the row's second piece, the provider's,
   * `isAgentRowPiece`), or alone in a row whose icon is a tool's
   * (`TOOL_ROW_TITLE_SELECTOR`). Not a label an exact entry knows (bb's
   * own "Ran tool", "Running command", or the user's own entry), nor
   * another lead of bb's. `null` anywhere else: a command's description
   * "Running tests" in its row (a `Terminal`), a Codex agent's reasoning
   * heading, the same words outside the timeline.
   */
  private toolRowName(piece: Element, english: string): string | null {
    const lead = TOOL_NAME_LEADS.find((word) => english.startsWith(word));
    const row = dom.parent(piece);
    if (lead === undefined || row === null || !isValueToolLead(english) || !isRowLead(piece)) return null;
    const name = english.slice(lead.length);
    if (name.trim().length === 0) return null;
    if (resolveValue(this.dictionary, english, null, this.contextAt(dom.firstChild(piece) ?? piece, piece)).via !== undefined) return null;
    // A second piece, told from bb's decorations by its markup, is the
    // provider's title (also one that reads "3s").
    return onlyPiece(row, piece) ? (dom.matches(row, TOOL_ROW_TITLE_SELECTOR) ? name : null) : name;
  }

  /**
   * The translation of `english`, the `title` of a timeline row
   * (`TIMELINE_TITLE_SELECTOR`) of several pieces or of one that no reading
   * of its own tells (`onePieceRow`), where it is what bb builds it from
   * (thread-detail `If`): the pieces' English joined by a space, bb's
   * duration after them in parentheses where the row shows one ("Ran git
   * status", "Searched for Hello in README.md", "Worked for (13s)",
   * "Waiting for answer <question>"). It says what the pieces show
   * (#451): their texts as the row reads them, joined the same way, the
   * duration as the row shows it in the language's parentheses
   * (`joinSummaryStatus`); an agent's words, a command, a path stay as
   * written there because the row keeps them so; a last piece we wrote
   * nothing in may hold less than the title, the end of what the title
   * holds there (a path bb shows by its file's name and puts whole in the
   * title), and the title's rest stays as bb wrote it ("Read file <path>"). `null` (English) while
   * the row shows bb's English; `undefined` for any other hint: one with
   * another decoration (a status, a badge, a summary's counts: their own
   * readings), one whose pieces it does not hold in turn, one the user's
   * own entries translate whole, and
   * bb's own title that an entry reads whole (`named` false: no agent's
   * words in the row).
   */
  private rowTitleHint(element: Element, attribute: string, english: string, named: boolean): string | null | undefined {
    if (attribute !== "title" || !dom.matches(element, TIMELINE_TITLE_SELECTOR) || this.onePieceRow(element) !== null) return undefined;
    // bb's own title an entry reads whole keeps that entry ("Ran 2
    // commands"); a row of an agent's words has none (`keptHint`).
    if (!named && resolveValue(this.dictionary, english, this.templates, this.contextAt(element, element)).via !== undefined) return undefined;
    const pieces: Element[] = [];
    let duration: Element | null = null;
    // Its children as the prototypes have them: one may be a form (`dom`).
    for (const child of dom.children(element)) {
      if (duration !== null) return undefined;
      if (dom.matches(child, ROW_DURATION)) duration = child;
      else if (dom.matches(child, ROW_DECORATION)) return undefined;
      else pieces.push(child);
    }
    // bb's duration after the pieces, in parentheses (none while it runs).
    let rest = english;
    if (duration !== null) {
      const time = this.englishTextOf(duration, true, NAME_TEXT_LENGTH);
      if (time.length > 0 && rest.endsWith(` (${time})`)) rest = rest.slice(0, rest.length - time.length - 3);
      else duration = null;
    }
    // The pieces' English in turn, a space between two. The last piece may
    // hold less than the title where we wrote nothing in it: bb shows a
    // path by its file's name and puts it whole in the title (`plainText`),
    // which ends with that name and stays as written there.
    // Each piece's English once; one longer than a reading takes leaves the title as it is.
    const read: { readonly piece: Element; readonly text: string }[] = [];
    for (const piece of pieces) {
      const text = this.englishTextOf(piece, true, ROW_TITLE_TEXT);
      if (text.length > 0) read.push({ piece, text });
      else if ((dom.textContent(piece) ?? "").length > 0) return undefined;
    }
    if (read.length === 0) return undefined;
    let whole: { readonly piece: Element; readonly text: string } | null = null;
    for (const [index, { piece, text }] of read.entries()) {
      if (index > 0) {
        if (!rest.startsWith(" ")) return undefined;
        rest = rest.slice(1);
      }
      const last = index === read.length - 1;
      if (rest.startsWith(text) && (!last || rest.length === text.length)) {
        rest = rest.slice(text.length);
      } else if (last && rest.endsWith(text) && !this.holdsOurText(piece)) {
        whole = { piece, text: rest };
        rest = "";
      } else {
        return undefined;
      }
    }
    if (rest.length > 0 || this.userLabel(element, element, english)) return undefined;
    const shown = shownPieces(element, whole);
    const output = duration === null ? shown : joinSummaryStatus(shown, (dom.textContent(duration) ?? "").trim());
    return output === english ? null : output;
  }

  /** Whether a text of `element` shows a translation of ours. */
  private holdsOurText(element: Element): boolean {
    const walker = bbTextWalker(element);
    for (let current = walker.nextNode(); current !== null; current = walker.nextNode()) {
      const text = current as Text;
      if (this.writtenText.get(text) === text.data) return true;
    }
    return false;
  }

  /**
   * The translation of `english`, the `title` of a timeline row of one
   * piece that no lead tells (#358, #378, #380, #385, `onePieceRow`),
   * where it is that piece as bb wrote it, alone or with bb's duration
   * after it ("Read file (3s)", bb 0.52 thread-detail `If`), and in a
   * system row (a warning's, an error's, a diagnostic event's, an
   * operation's) with bb's status ("Provider rate limit reached (error)",
   * "Folders missing on this machine (error)"): the piece as the row reads it (`onePieceText`), then the
   * duration as bb wrote it or the status as the row shows it (its context
   * entry, `joinRowStatus`), in parentheses as the language writes them
   * (`joinSummaryStatus`). `null` (English) where no entry reads the piece
   * or the status; `undefined` for any other hint (a row's with a badge,
   * or with a status in another row, goes the usual way, exact entries
   * only), and for one the user's own entries translate as a whole. The
   * hint is read and written by summary-status.ts (`rowHintTail`,
   * `translateRowHint`), which the live check runs in its page too (#464);
   * here the row's DOM says which tail it shows, and a duration is the
   * one its decoration shows, whatever bb's formatter wrote.
   */
  private onePieceRowHint(element: Element, attribute: string, english: string): string | null | undefined {
    const kind = attribute === "title" ? this.onePieceRow(element) : null;
    if (kind === null || this.userLabel(element, element, english)) return undefined;
    // Its children: any may be a form (`dom`).
    const piece = dom.firstElementChild(element)!;
    const label = this.englishTextOf(piece, true, NAME_TEXT_LENGTH);
    let tail: RowHintTail = { duration: null, status: null };
    let word: Element | null = null;
    if (english !== label) {
      // The row shows its tail as one decoration after the piece.
      const decoration = dom.nextElementSibling(piece);
      if (decoration === null || dom.nextElementSibling(decoration) !== null) return undefined;
      if (dom.matches(decoration, ROW_DURATION)) {
        // bb's duration as the row shows it, whatever its formatter wrote.
        const duration = this.englishTextOf(decoration, true, NAME_TEXT_LENGTH);
        if (duration.length === 0 || english !== `${label} (${duration})`) return undefined;
        tail = { duration, status: null };
      } else {
        // bb's status after a system row's message (`Ap`): a warning's, an
        // error's, a failed operation's; after the message as the row shows
        // it, which may end in a space of the provider's.
        const status = kind === "icon" || kind === "summary" ? null : rowHintTail(english, label);
        if (status === null || status.status === null) return undefined;
        word = this.rowStatusWord(decoration, status.status, status.duration);
        if (word === null) return undefined;
        tail = status;
      }
    }
    const status = word;
    return translateRowHint(label, tail, {
      piece: (text) => this.onePieceText(piece, text),
      // A single row's word reads as the row shows it, by its context entry.
      status: (text) =>
        status === null
          ? null
          : (resolveValue(this.dictionary, text, this.templates, this.contextAt(dom.firstChild(status) ?? status, status)).hit ?? null),
    });
  }

  /**
   * The translation of `english`, the one piece `piece` of a timeline row
   * that no lead tells (`onePiece`), as its row reads it: by the name
   * hints of `tool-row` in a tool's row (`toolRowName`), by an exact entry,
   * or, in a warning's, an error's or a diagnostic event's row, by the
   * entries of `notice-row` for that row (`noticeText`); `null` for none.
   */
  private onePieceText(piece: Element, english: string): string | null {
    const name = this.toolRowName(piece, english);
    const tool = name === null ? null : (this.nameHints?.translate("tool-row", english, name) ?? null);
    if (tool !== null) return tool;
    const exact = resolveValue(this.dictionary, english, null, this.contextAt(dom.firstChild(piece) ?? piece, piece));
    const notice = noticeRowOf(this.onePiece(piece));
    if (exact.via !== undefined || notice === null) return exact.output;
    return this.noticeText(english, notice);
  }

  /**
   * Which kind of a timeline row of one piece that no lead tells `row`, a
   * span with a `title`, is the title of (#358, #378, #380,
   * `onePieceRowOf`), read once a pass; `null` for any other.
   */
  private onePieceRow(row: Element): OnePieceRow | null {
    if (!dom.hasAttribute(row, "title")) return null;
    let kind = this.onePieceRows.get(row);
    if (kind === undefined) {
      kind = onePieceRowOf(row);
      this.onePieceRows.set(row, kind);
    }
    return kind;
  }

  /** The kind of the row whose one piece `piece` is (`onePieceRow`), or `null`. */
  private onePiece(piece: Element | null): OnePieceRow | null {
    // Any text's parent, and its parent: either may be a form (`dom`).
    const row = piece === null ? null : dom.parent(piece);
    return row === null || dom.firstElementChild(row) !== piece ? null : this.onePieceRow(row);
  }

  /**
   * Which row's body `element`, a `pre`, is in a thread's timeline:
   * `ROW_DETAIL_SELECTOR` in the row of an error (#385, `ERROR_ROW_ID`), a
   * warning (#394, `WARNING_ROW_ID`) or an operation (#394,
   * `OPERATION_ROW_ID`: a generic operation, a parent change, the turn
   * watchdog) or a thread's setup (#418, `SETUP_ROW_ID`), the nearest;
   * `null` for any other. The body is the row's detail whole, bb's own
   * sentence ("Please retry the thread to continue.", a title over 80
   * characters that bb moved there, "Updated environment directory to
   * <path>") or the provider's (its stderr, a reconnect's cause, an
   * error's text, a warning's details); a setup's, its steps and output
   * one per line. The one `pre` read (`rowDetailText`); any other stays
   * protected.
   */
  private rowDetail(element: Element): DetailRow | null {
    if (!dom.matches(element, ROW_DETAIL_SELECTOR) || dom.matches(element, PROTECTED_BESIDES_PRE)) return null;
    const id = timelineRowId(element);
    if (id === null) return null;
    const row: DetailRow | null = ERROR_ROW_ID.test(id)
      ? "error"
      : WARNING_ROW_ID.test(id)
        ? "warning"
        : OPERATION_ROW_ID.test(id)
          ? "operation"
          : SETUP_ROW_ID.test(id)
            ? "setup"
            : null;
    if (row === null) return null;
    // Inside another protected area (a message, `data-bb-i18n-skip`, an
    // editor), or marked so itself, it stays protected. The parent may be
    // a form (`dom`).
    const outer = dom.parent(element);
    return outer === null || (dom.closest(outer, PROTECTED_SELECTOR) === null && dom.closest(outer, ATTRIBUTE_PROTECTED_SELECTOR) === null)
      ? row
      : null;
  }

  /**
   * The translation of `english`, the text `node` of the body of the row
   * `row` (`rowDetail`), read whole: one of bb's own details for that row
   * exactly as bb writes it (`ERROR_DETAILS`, `WARNING_DETAILS`,
   * `OPERATION_DETAILS`) by its entry, else one of bb's sentences around a
   * provider's values by an entry of `notice-row` for that body
   * (`noticeText`: an error's row, a warning's or an operation's body);
   * a setup's body line by line (`setupBodyText`, #418); never by another
   * exact entry or a template, as the provider's detail there may read
   * like a key ("Permission denied"). `null` (as written) for none, and
   * where the `pre` holds more than this one text.
   */
  private rowDetailText(node: Text, english: string, row: DetailRow): string | null {
    const parent = node.parentElement!;
    if (dom.childNodes(parent).length !== 1) return null;
    if (row === "setup") return this.setupBodyText(node, parent, english);
    const { exact: details, notices } = DETAILS[row];
    if (details.has(english)) return this.detailExact(english, this.contextAt(node, parent));
    return this.noticeText(english, notices);
  }

  /** `english`, one of bb's details or steps of a row's body (`DETAILS`), by its own exact entry; `null` for none. */
  private detailExact(english: string, context: ContextLookup | null): string | null {
    const exact = resolveValue(this.dictionary, english, null, context);
    return exact.via !== undefined && exact.entry === english ? exact.output : null;
  }

  /**
   * The translation of `english`, the text `node` of a thread's setup body
   * (#418, `rowDetail`), read line by line (bb 0.52 server
   * `buildTimelineOperationDetail`: the setup's steps and output, one per
   * line): a line that is one of bb's steps (`setupLine`) in the
   * language's words, every other line (the setup's output, a path, a
   * provider's reason) as written. `null` where no line is a step.
   */
  private setupBodyText(node: Text, parent: Element, english: string): string | null {
    const context = this.contextAt(node, parent);
    let read = false;
    const lines = english.split("\n").map((line) => {
      const output = line.length > SETUP_LINE_LENGTH ? null : this.setupLine(line, context);
      if (output === null) return line;
      read = true;
      return output;
    });
    return read ? lines.join("\n") : null;
  }

  /**
   * A line of a setup body (`setupBodyText`) in the language's words, or
   * `null` to keep it as written: one of bb's steps (`setupStep`), also
   * after a folder's label where bb writes one (`SETUP_LABELLED_STEPS`:
   * "api: Running .bb-env-setup.sh"), the label as written. A line read
   * both whole and after a label ("Using folder: Running .bb-env-setup.sh")
   * tells no one way and stays as written.
   */
  private setupLine(line: string, context: ContextLookup | null): string | null {
    const whole = this.setupStep(line, context, false);
    const colon = line.indexOf(": ");
    // The label is a folder's last part (`folderLabel`): no separator, no
    // blank edge.
    const label = colon <= 0 ? null : line.slice(0, colon);
    if (label === null || /[/\\]|^\s|\s$/.test(label)) return whole;
    const step = this.setupStep(line.slice(colon + 2), context, true);
    if (step === null) return whole;
    return whole === null ? `${label}: ${step}` : null;
  }

  /**
   * `text`, one of bb's steps of a thread's setup in the language's words,
   * or `null`: an exact entry of `SETUP_STEPS`, else the body's own
   * `notice-row` entries (`SETUP_BODY_NOTICES`, one reading only), tried
   * only on a text that starts with the words of one of them
   * (`SETUP_BODY_FIRST_WORDS`, then `SETUP_BODY_LEADS`); with bb's duration after it (`SETUP_DURATION`,
   * as written) one of `SETUP_TIMED_STEPS`; after a folder's label
   * (`labelled`) one of `SETUP_LABELLED_STEPS` only.
   */
  private setupStep(text: string, context: ContextLookup | null, labelled: boolean): string | null {
    const duration = text.endsWith(")") ? SETUP_DURATION.exec(text) : null;
    if (duration !== null) {
      const step = text.slice(0, duration.index);
      if (SETUP_TIMED_STEPS.has(step) && (!labelled || SETUP_LABELLED_STEPS.has(step))) {
        const words = this.detailExact(step, context);
        return words === null ? null : words + duration[0];
      }
    }
    if (SETUP_STEPS.has(text)) return labelled && !SETUP_LABELLED_STEPS.has(text) ? null : this.detailExact(text, context);
    if (!SETUP_BODY_FIRST_WORDS.has(text.slice(0, text.indexOf(" ")))) return null;
    if (!labelled && SETUP_LABELLED_ONLY_LEADS.some((lead) => text.startsWith(lead))) return null;
    const leads = labelled ? SETUP_LABELLED_LEADS : SETUP_BODY_LEADS;
    return leads.some((lead) => text.startsWith(lead)) ? this.noticeText(text, "setup-body") : null;
  }

  /**
   * The translation of `english`, a warning's, an error's or a diagnostic
   * event's message in its row `row` (#380, #385; an error's body too), or
   * a warning's or an operation's body (#394), by an entry of `notice-row`
   * for that row or body: one of bb's
   * sentences around a provider's values ("Model fallback: <model> →
   * <model>", "<tool> was denied automatically"), the values read from the
   * message itself, as bb wrote them (`readNotice`: one way to split it, the
   * entry with the most words of its own, a reconnect's counts digits
   * only), bb's own cause of an answer without the person in the language's
   * words (#410, `translateNotice`). `null` where none reads it.
   */
  private noticeText(english: string, row: NoticeRow | NoticeBody): string | null {
    const hints = this.nameHints;
    if (hints === null) return null;
    // The row's piece and its `title` read the same message: once a pass.
    const key = `${row}\u0000${english}`;
    const read = this.noticeReads.get(key);
    if (read !== undefined) return read;
    this.noticeEntries ??= hints.entries().filter((entry) => entry.place === "notice-row");
    const reading = readNotice(this.noticeEntries, english, row);
    const output = reading === null ? null : translateNotice(hints, this.noticeEntries, reading);
    this.noticeReads.set(key, output);
    return output;
  }

  /**
   * The description of the background task that `element` names in its
   * `aria-label` (bb 0.52 thread-detail, #353): the card's single row
   * ("Background command: <description>"), its toggle beside the count
   * ("Running 1 background command: <description>"), a task's Stop button
   * ("Stop background command: <description>") and a script's details
   * ("What <description> is doing"), read from the description the card
   * shows beside it (`BACKGROUND_TASK_SELECTOR`), exactly as written;
   * `null` for any other element.
   */
  private backgroundTaskName(element: Element): string | null {
    let description: Element | null = null;
    // Any element with a hint: it may be a form (`dom`).
    if (dom.matches(element, BACKGROUND_TASK_ROW) || dom.matches(element, BACKGROUND_TOGGLE)) {
      description = dom.querySelector(element, BACKGROUND_DESCRIPTION);
    } else if (dom.matches(element, BACKGROUND_DETAILS)) {
      description = dom.maybe.querySelector(dom.previousElementSibling(element), BACKGROUND_DESCRIPTION) ?? null;
    } else if (dom.matches(element, BACKGROUND_STOP)) {
      const row = dom.closest(element, `${BACKGROUND_TASK_ROW}, ${BACKGROUND_LIST_ROW}`);
      description =
        row !== null
          ? dom.querySelector(row, BACKGROUND_DESCRIPTION)
          : (dom.maybe.querySelector(dom.closest(element, BACKGROUND_TOGGLE_ROW), `${BACKGROUND_TOGGLE} ${BACKGROUND_DESCRIPTION}`) ?? null);
    }
    if (description === null) return null;
    const name = this.englishTextOf(description, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * The label of the panel's tab whose close button is `element` (#353),
   * when its hint `english` is bb's "Close <label>" around it, exactly as
   * bb wrote it, and the span that shows it; `null` for any other element
   * and hint.
   */
  private panelTabLabel(element: Element, english: string): { readonly name: string; readonly label: Element } | null {
    if (!english.startsWith(CLOSE_LEAD) || !dom.matches(element, PANEL_TAB_CLOSE)) return null;
    const label = dom.querySelector(dom.parent(element)!, PANEL_TAB_LABEL);
    if (label === null) return null;
    const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 || english !== `${CLOSE_LEAD}${name}` ? null : { name, label };
  }

  /**
   * The label of the panel's tab whose context menu is `element` (#359),
   * when its `aria-label` `english` is bb's "<label> tab actions" around
   * it, exactly as bb wrote it, and the span that shows it: the tab whose
   * trigger the menu opened from (`OPEN_TAB_TRIGGER`; the menu is a portal
   * of its own). `null` for any other element and hint, and while no open
   * tab's label makes the whole hint.
   */
  private tabActionsLabel(element: Element, english: string): { readonly name: string; readonly label: Element } | null {
    if (!english.endsWith(TAB_ACTIONS_SUFFIX) || !dom.matches(element, TAB_ACTIONS_MENU)) return null;
    for (const tab of dom.documentQuerySelectorAll(dom.ownerDocument(this.root) ?? document, OPEN_TAB_TRIGGER)) {
      const label = dom.querySelector(tab, PANEL_TAB_LABEL);
      if (label === null) continue;
      const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
      if (name.trim().length > 0 && english === `${name}${TAB_ACTIONS_SUFFIX}`) return { name, label };
    }
    return null;
  }

  /**
   * The name of the workflow whose card above the composer `element` is a
   * control of (#359): the card's toggle (`WORKFLOW_TOGGLE_SELECTOR`,
   * "Workflow: <name>"; not the stack's, which controls nothing), the workflows plugin's group around it and the
   * button beside it ("Workflow controls: <name>", "Open workflow <name>
   * in side panel"), and the button that folds the card's body, a region
   * the toggle names ("Collapse workflow <name>"), read from the name the
   * toggle shows (`WORKFLOW_NAME_SELECTOR`), exactly as written; `null` for
   * any other element.
   */
  private workflowName(element: Element): string | null {
    let toggle: Element | null = null;
    // Any element with a hint, and its parent: either may be a form (`dom`).
    const parent = dom.parent(element);
    if (dom.matches(element, WORKFLOW_TOGGLE_SELECTOR)) {
      // One card's toggle; the stack's ("<n> workflows running. Show all")
      // controls nothing and its hint holds no name.
      toggle = dom.hasAttribute(element, "aria-controls") ? element : null;
    } else if (dom.matches(element, WORKFLOW_GROUP) || (parent !== null && dom.matches(parent, WORKFLOW_GROUP))) {
      const group = dom.matches(element, WORKFLOW_GROUP) ? element : parent!;
      toggle = [...dom.children(group)].find((child) => dom.matches(child, WORKFLOW_TOGGLE_SELECTOR)) ?? null;
    } else if (dom.matches(element, "button[aria-controls]")) {
      const body = dom.closest(element, WORKFLOW_BODY);
      const named =
        body !== null && dom.id(body) === dom.attribute(element, "aria-controls")
          ? dom.getElementById(dom.ownerDocument(this.root) ?? document, dom.attribute(body, "aria-labelledby")!)
          : null;
      toggle = named !== null && dom.matches(named, WORKFLOW_TOGGLE_SELECTOR) && dom.attribute(named, "aria-controls") === dom.id(body!) ? named : null;
    }
    const shown = dom.maybe.querySelector(toggle, WORKFLOW_NAME);
    if (shown == null) return null;
    const name = this.englishTextOf(shown, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * Whether `english`, the `aria-label` of `element`, is the label of the
   * workflows plugin's tab of a run whose select button `element` is
   * (`WORKFLOW_TAB_BUTTON_SELECTOR`, the compact strip names the button so),
   * kept as the label is (#359): the run's name, but bb's "Workflow run".
   */
  private workflowTabHint(element: Element, english: string): boolean {
    if (!dom.matches(element, PANEL_TAB_SELECT) || !dom.matches(element, WORKFLOW_TAB_BUTTON_SELECTOR)) return false;
    const label = dom.querySelector(dom.parent(element)!, PANEL_TAB_LABEL);
    return label !== null && english !== WORKFLOW_TAB_FALLBACK && this.englishTextOf(label, true) === english;
  }

  /**
   * Whether the title of the plugin's request whose shell is `shell`
   * (`QUESTION_SHELL_SELECTOR`, its `aria-label`) is the plugin's own
   * "<n> questions" (ask-user-question's and Codex's title of a request of
   * two or more questions, `SEVERAL_QUESTIONS`), a label translated as one:
   * the form shows as many tabs, or is not there yet (a plugin's bundle,
   * it comes after the shell, which is read again then,
   * `rereadQuestionShell`). One question's short label or title, and a Pi
   * extension's title, are the agent's and the extension's even where they
   * read so.
   */
  private questionShellByBb(shell: Element | null): boolean {
    if (shell === null || dom.maybe.attribute(dom.parent(shell), "data-request-kind") === PI_EXTENSION_REQUEST) return false;
    const count = SEVERAL_QUESTIONS.exec(this.englishAttribute(shell, "aria-label") ?? "");
    if (count === null || Number(count[1]) < 2) return false;
    const form = dom.querySelector(shell, QUESTION_FORM);
    return form === null || dom.querySelectorAll(form, ":scope [data-question-tabs] button").length === Number(count[1]);
  }

  /**
   * The title of the card whose body `element` folds (#353), when its hint
   * `english` is bb's "Collapse <title>" around the title the card's toggle
   * shows, exactly as bb wrote it, and the span that shows it; `null` for
   * any other element and hint, and for bb's own cards, whose fold button
   * says their title lowercased or a count.
   */
  private cardTitle(element: Element, english: string): { readonly name: string; readonly label: Element } | null {
    if (!english.startsWith(COLLAPSE_LEAD) || !dom.matches(element, CARD_FOLD)) return null;
    const body = dom.closest(element, CARD_BODY);
    if (body === null || dom.id(body) !== dom.attribute(element, "aria-controls")) return null;
    const toggle = dom.getElementById(dom.ownerDocument(this.root) ?? document, dom.attribute(body, "aria-labelledby")!);
    const label = toggle !== null && dom.attribute(toggle, "aria-controls") === dom.id(body) ? dom.querySelector(toggle, CARD_TITLE) : null;
    if (label == null) return null;
    const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 || english !== `${COLLAPSE_LEAD}${name}` ? null : { name, label };
  }

  /**
   * The short label of the question whose answer field is `element`
   * (#353), when its hint `english` is "<short label> answer" and the label
   * is the agent's, exactly as written; `null` for any other element and
   * hint, and for bb's own "Question 2" when the agent gave none
   * (`questionTabFallback`), which its template reads.
   */
  private answerFieldLabel(element: Element, english: string): string | null {
    if (!english.endsWith(ANSWER_SUFFIX) || !dom.matches(element, ANSWER_FIELD)) return null;
    const label = english.slice(0, -ANSWER_SUFFIX.length);
    return label.trim().length === 0 || this.questionLabelByBb(element, label, questionPosition(element)) ? null : label;
  }

  /**
   * The sender of the queued message whose sender's line is `element`
   * (#353), when its `title` `english` is bb's "From <sender>" around what
   * the line shows: the thread that sent it as its mention shows it,
   * exactly as bb wrote it, or bb's own "Agent" (a span of its own, for an
   * agent without a thread), shown in the language's words. `null` for any
   * other element and hint.
   */
  private queuedSender(
    element: Element,
    english: string,
  ): { readonly name: string; readonly shown?: (name: string) => string } | null {
    if (!english.startsWith(QUEUED_SENDER_LEAD) || !dom.matches(element, QUEUED_SENDER)) return null;
    const name = english.slice(QUEUED_SENDER_LEAD.length);
    const last = dom.lastElementChild(element);
    if (name.trim().length === 0 || last === null || last === dom.firstElementChild(element)) return null;
    if (normalizeKey(this.englishTextOf(last, true, NAME_TEXT_LENGTH)) !== normalizeKey(name)) return null;
    if (dom.querySelector(last, MENTION) !== null) return { name };
    return { name, shown: (value) => resolveValue(this.dictionary, value, null).output ?? value };
  }

  /**
   * The translation of `english`, the text `node` of bb's words in a
   * queued message's row or wait that only their place reads (#389, #390,
   * queued-status.ts `queuedPlace`), or `null` to keep it as written:
   *
   * - a system notice's text, by the entries of `queued-notice` around the
   *   name the notice's icon tells (`queuedNotice`), or bb's notice
   *   without a name by its templates and exact entries
   *   (`queuedNoticeText`);
   * - bb's "From" before a sender, by its context entry of the markup
   *   `queued-sender` only (the exact entry "From" is another place's
   *   word), and bb's "Agent" after it by its exact entry;
   * - the countdown after a scheduled send, "in 5m" (with the "· " before
   *   it where it is one text), by the entries of `queued-wait`;
   * - a retry's status, bb's words in it by the entries of `queued-wait`,
   *   the failed turn's reason, the plugin's name, its reason and the time
   *   as written (`retryText`).
   *
   * `undefined` for any other text (bb's status in a row is a label, as
   * above the queue), and for one the user's own entries translate as a
   * whole.
   */
  private queuedText(node: Text, english: string, place: QueuedPlace): string | null | undefined {
    const parent = node.parentElement;
    if (parent === null || place === "status" || this.userLabel(node, parent, english)) return undefined;
    const core = english.trim();
    const edge = (output: string | null) =>
      output === null ? null : english.slice(0, english.indexOf(core)) + output + english.slice(english.indexOf(core) + core.length);
    switch (place) {
      case "notice":
        return edge(this.queuedNoticeText(dom.parent(parent)!, core, node));
      case "sender-lead": {
        const lead = resolveValue(this.dictionary, core, null, this.contextAt(node, parent));
        return lead.via === "context" ? edge(lead.output) : null;
      }
      case "sender-agent":
        return core === QUEUED_AGENT ? edge(resolveValue(this.dictionary, core, null).output) : null;
      case "countdown":
        // bb's DOM holds "· " and "in 5m" as two texts of the span.
        return edge(translateCountdown(core, this.waitWords));
      case "retry": {
        // In a row the retry's cell tells a retry, and its kind (after bb
        // restarted or a failed turn). Above the queue only bb's icon does,
        // which a plugin's hold may show as its own: a status of another
        // shape is a label there, and a plugin's hold ("Held by …") of a
        // retry's shape does not tell (a failed turn's reason may read so).
        const row = dom.closest(parent, QUEUED_ROW);
        const status = readRetryStatus(core, row === null ? null : this.retryRestarted(row));
        if (row === null && (status === null || core.startsWith(PLUGIN_HOLD))) return status === null ? undefined : null;
        return status === null ? null : edge(this.retryText(status));
      }
    }
  }

  /**
   * Whether the retry in the queued row `row` resumes after bb restarted
   * (its cell's sentence, `At` with `jZ`: "Resume after bb restarted") or
   * retries a failed turn ("Retry failed turn from …"), as bb wrote the
   * cell's `title`; `null` where the row tells neither.
   */
  private retryRestarted(row: Element): boolean | null {
    const cell = dom.querySelector(row, QUEUED_RETRY_CELL);
    const sentence = cell === null ? null : this.englishAttribute(cell, "title");
    if (sentence === RESUME_SENTENCE) return true;
    return sentence?.startsWith(RETRY_SENTENCE) === true ? false : null;
  }

  /**
   * The translation of the `title` of a queued message's system notice
   * (`QUEUED_NOTICE`, #389), read as the notice's text is
   * (`queuedNoticeText`):
   * `null` to keep it as written; `undefined` for any other hint, and for
   * one the user's own entries translate as a whole.
   */
  private queuedHint(element: Element, attribute: string, english: string): string | null | undefined {
    if (attribute !== "title" || !dom.matches(element, QUEUED_NOTICE) || dom.closest(element, QUEUED_ROW) === null) return undefined;
    if (this.userEntry(resolveValue(this.dictionary, english, null, this.contextAt(element, element)).entry)) return undefined;
    return this.queuedNoticeText(element, english, element);
  }

  /**
   * The translation of `english`, a queued message's system notice in its
   * cell `notice` (its text, or its `title`; `self` the node it is read
   * for), by the kind its icon tells (`queuedNotice`): around a name by the
   * entries of `queued-notice`, the name whole as written; bb's notice
   * without a name ("3 threads updated", "System Message") by its
   * templates and exact entries. `null` to keep it as written.
   */
  private queuedNoticeText(notice: Element, english: string, self: Node): string | null {
    const icon = dom.maybe.attribute(dom.querySelector(notice, ":scope > [data-icon]"), "data-icon") ?? null;
    const reading = queuedNotice(icon, english);
    if (reading === null) return null;
    if (reading === "label") return resolveValue(this.dictionary, english, this.templates, this.contextAt(self, notice)).output;
    return this.nameHints?.translate("queued-notice", english, reading.name) ?? null;
  }

  /**
   * A retry's status `status` (`readRetryStatus`) with bb's words in the
   * language's (queued-status.ts `translateRetryStatus`); `null` where none
   * of bb's words has an entry.
   */
  private retryText(status: RetryStatus): string | null {
    return this.nameHints === null ? null : translateRetryStatus(status, this.waitWords);
  }

  /** bb's words of a wait by the entries of `queued-wait` (queued-status.ts `WaitWords`). */
  private readonly waitWords = (hint: string, names: string | readonly string[]): string | null =>
    this.nameHints?.translate("queued-wait", hint, names) ?? null;

  /**
   * The machine whose token the Rotate button `element` renews, in the
   * Account Pooler's "Machine tokens" list (#320): the button in the
   * control of a machine's row there, whose title holds the name
   * (`MACHINE_TOKEN_NAME_SELECTOR`), exactly as bb wrote it. `null` for any
   * other element.
   */
  private machineTokenName(element: Element): string | null {
    const holder = dom.parent(element);
    if (dom.localName(element) !== "button" || holder === null || !dom.matches(holder, SETTINGS_CONTROL)) return null;
    const row = machineTokenRowOf(element);
    if (row === null || dom.parent(holder) !== dom.firstElementChild(row)) return null;
    const name = this.englishTextOf(dom.querySelector(row, MACHINE_TOKEN_TITLE)!, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }


  /**
   * The machine whose name `element` shows with its `title` ("Machine:
   * <name>"), the value of a machine picker (bb's OptionDisplay) or the
   * span of its menu's button that holds the name, exactly as bb wrote it
   * (`machineInPicker`); `null` for any other element and hint, and where
   * the value is bb's own "Loading…" or "No machines".
   */
  private terminalMachine(element: Element, attribute: string): string | null {
    if (attribute !== "title") return null;
    const name = dom.matches(element, "[data-option-display]")
      ? dom.querySelector(element, `:scope > span > [data-promptbox-full-label]`)
      : dom.parentMatches(element, 'button[aria-haspopup="menu"]') && dom.firstElementChild(dom.parent(element)!) === element
        ? dom.querySelector(element, ":scope > span:last-child")
        : null;
    if (name == null || !dom.matches(name, PICKER_NAME_SELECTOR) || !this.machineInPicker(name)) return null;
    const text = this.englishTextOf(name, true, NAME_TEXT_LENGTH);
    return text.trim().length === 0 ? null : text;
  }

  /**
   * The names a hint of a project's warm worktrees holds (the worktree
   * plugin's settings, `WARM_WORKTREE_PROJECTS`), as the rows show them,
   * exactly as bb wrote them: the project's count menu ("<project> warm
   * worktrees"), a machine's ("<project> warm worktrees on <machine>"), a
   * folder's checkbox ("<project> warm worktrees: worktree of <folder>", or
   * "… on <machine>: …" under a machine). The project's name, then the
   * machine's, the folder's last; `null` for any other element and hint.
   */
  private warmWorktreeNames(element: Element, attribute: string): readonly string[] | null {
    if (attribute !== "aria-label") return null;
    const row = dom.closest(element, LIST_ITEM);
    const grid = dom.maybe.firstElementChild(row);
    const holder = dom.parent(element);
    if (row == null || grid == null || holder == null || dom.parent(holder) !== grid) return null;
    const control = dom.matches(holder, SETTINGS_CONTROL) && dom.matches(element, '[role="combobox"]');
    const checkbox = holder === dom.firstElementChild(grid) && dom.matches(element, '[role="checkbox"]');
    if (!control && !checkbox) return null;
    // The rows from the element's own up to the project's.
    const rows = [row];
    for (let current: Element = row; !dom.parentMatches(current, WARM_WORKTREE_PROJECTS); ) {
      const outer = dom.maybe.closest(dom.parent(current), LIST_ITEM);
      if (outer == null || rows.length === 3) return null;
      rows.push(outer);
      current = outer;
    }
    // A count menu is a project's or a machine's; a checkbox, a folder's.
    if (control ? rows.length > 2 : rows.length < 2) return null;
    const names = rows.reverse().map((found) => {
      const title = dom.querySelector(found, ROW_TITLE);
      return title === null ? "" : this.englishTextOf(title, true, NAME_TEXT_LENGTH);
    });
    return names.some((name) => name.trim().length === 0) ? null : names;
  }

  /**
   * Whether `element`, a place where a picker shows the name of what it
   * picks (`PICKER_NAME_SELECTOR`), shows a machine's name: the picker is
   * labelled `MACHINE_PICKER_LABEL` (bb's TerminalHostSelector in a new tab
   * and in a file preview's header, the menu of the dialog that adds a
   * project's folder), read in English as bb wrote it. The value's label
   * for screen readers reads "Machine: "; the menu's button has it as its
   * `aria-label`; the menu is labelled by its button (Radix) or, on a phone,
   * its drawer by a heading. bb's own "Loading…" and "No machines" as the
   * value are bb's labels (`TERMINAL_HOST_FALLBACKS`).
   */
  private machineInPicker(element: Element): boolean {
    if (dom.matches(element, PICKER_VALUE_SELECTOR)) {
      const label = dom.previousElementSibling(element);
      return (
        label !== null &&
        this.englishTextOf(label) === `${MACHINE_PICKER_LABEL}:` &&
        !TERMINAL_HOST_FALLBACKS.includes(this.englishTextOf(element, true))
      );
    }
    if (dom.matches(element, PICKER_BUTTON_NAME_SELECTOR)) {
      const button = dom.parent(dom.parent(element)!)!;
      return this.originalAttribute(button, "aria-label") === MACHINE_PICKER_LABEL;
    }
    return dom.matches(element, PICKER_ITEM_NAME_SELECTOR) && this.menuLabelled(element, (label) => label === MACHINE_PICKER_LABEL);
  }

  /**
   * Whether the menu `element` is in is labelled (`aria-labelledby`) by a
   * label that `test` takes, read in English as bb wrote it: Radix's menu
   * by its button's `aria-label`, a phone's drawer by its heading.
   */
  private menuLabelled(element: Element, test: (label: string) => boolean): boolean {
    const menu = dom.closest(element, LABELLED_MENU);
    const ids = dom.maybe.attribute(menu, "aria-labelledby")?.split(/\s+/) ?? [];
    return ids.some((id) => {
      const label = id.length === 0 ? null : dom.getElementById(dom.ownerDocument(element), id);
      if (label === null || dom.contains(label, element)) return false;
      const name = dom.hasAttribute(label, "aria-label") ? this.originalAttribute(label, "aria-label") : this.englishTextOf(label);
      return name !== null && test(name);
    });
  }

  /**
   * Whether `element`, a place where a picker shows the name of what it
   * picks (`PICKER_NAMES`), shows a name there: a machine's
   * (`machineInPicker`) or a usage location's (`usageLocationShown`).
   */
  private pickerShowsName(element: Element): boolean {
    return (
      (dom.matches(element, PICKER_NAME_SELECTOR) && this.machineInPicker(element)) ||
      (dom.matches(element, USAGE_PICKER_NAME_SELECTOR) && this.usageLocationShown(element)) ||
      (dom.matches(element, MCP_CARD_PIECE) && this.mcpCardShowsName(element))
    );
  }

  /**
   * Whether `element`, a piece of a row of the MCP gateway's cards
   * (`MCP_CARD_PIECE`, #419), shows a name or a value of the connection's,
   * by the row's label read in English as bb wrote it: a row whose label
   * is none of bb's (`MCP_CARD_LABELS`, `MCP_CARD_LABEL_SHAPES`; in the
   * import card, whose title starts with "Import ", every row but the
   * machine's, the last before the picker's) is a server's, its label,
   * value and line all its own; the audience picker's rows are bb's; a
   * value in code's font (an address, a short name, tools); the value of a
   * machine's and a name's row, the line under the headers' (their names).
   * A header named "Key" or a tool named "Default" stays so.
   */
  private mcpCardShowsName(element: Element): boolean {
    const parent = dom.parent(element);
    const row = parent !== null && dom.localName(parent) === "dd" ? dom.parent(parent) : parent;
    const label = dom.maybe.firstElementChild(row) ?? null;
    if (label === null || dom.localName(label) !== "dt") return false;
    const english = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    // The audience picker's rows (`ei`: a radio group in the value's place)
    // are bb's in every card.
    if (dom.querySelector(row!, MCP_CARD_PICKER) !== null) return false;
    // The import card (titled "Import <server>?" or "Import 3 connections?")
    // has a row per server, labelled by its name, then bb's "Machine", the
    // last row before the picker's.
    const card = dom.closest(label, "section");
    const importing = card !== null && (this.originalAttribute(card, "aria-label") ?? "").startsWith(MCP_IMPORT_TITLE);
    const bbs = importing
      ? english === MCP_IMPORT_LABEL && this.lastMcpRow(row!)
      : MCP_CARD_LABELS.has(english) || MCP_CARD_LABEL_SHAPES.test(english);
    if (element === label) return !bbs;
    if (!bbs) return true;
    if (dom.previousElementSibling(element) === null) return dom.classList(element).contains("font-mono") || MCP_CARD_NAMED_VALUES.has(english);
    return MCP_CARD_NAMED_DETAILS.has(english);
  }

  /** Whether `row`, a row of an MCP gateway card (`MCP_CARD_ROW`), is the last before the audience picker's rows, or the last of all. */
  private lastMcpRow(row: Element): boolean {
    const next = dom.nextElementSibling(row);
    return next === null || dom.querySelector(next, MCP_CARD_PICKER) !== null;
  }

  /**
   * Whether `element`, a place where a picker of a usage location shows a
   * name (`USAGE_PICKER_NAME_SELECTOR`), shows a machine's name or a usage
   * source's label (#217), by bb's label of the picker read in English as
   * bb wrote it: the usage panel's button whose `aria-label` is "Usage
   * machine: <the name it shows>" (its "Usage" beside "Usage machine" is
   * bb's), Settings → Usage's button labelled "Usage source", and an item
   * of a menu either button labels, or of the drawer a phone shows it in,
   * whose heading reads "Usage source".
   */
  private usageLocationShown(element: Element): boolean {
    if (dom.matches(element, USAGE_PICKER_BUTTON_NAME_SELECTOR)) {
      const button = dom.closest(element, USAGE_PANEL_PICKER);
      const name = this.englishTextOf(element, true, NAME_TEXT_LENGTH);
      return button !== null && name === this.usagePanelMachine(button);
    }
    const button = dom.parent(element);
    if (button === null) return false;
    if (dom.matches(element, USAGE_SOURCE_BUTTON_NAME_SELECTOR)) return this.originalAttribute(button, "aria-label") === USAGE_SOURCE_LABEL;
    return (
      dom.matches(element, USAGE_PICKER_ITEM_NAME_SELECTOR) &&
      this.menuLabelled(
        element,
        (label) => label === USAGE_SOURCE_LABEL || label === USAGE_MACHINE_LABEL || label.startsWith(`${USAGE_MACHINE_LABEL}: `),
      )
    );
  }

  /**
   * The machine or usage source the usage panel's picker `button` shows,
   * exactly as bb wrote it: its whole text, while its `aria-label` read in
   * English is "Usage machine: <that text>"; `null` while it shows none
   * (bb's "Usage" beside "Usage machine").
   */
  private usagePanelMachine(button: Element): string | null {
    const name = this.englishTextOf(button, true, NAME_TEXT_LENGTH);
    return name.trim().length > 0 && this.originalAttribute(button, "aria-label") === `${USAGE_MACHINE_LABEL}: ${name}` ? name : null;
  }

  /**
   * The names an `aria-label` of the sidebar's usage panel holds (#217),
   * exactly as bb wrote them: the machine or the usage source its picker
   * shows (`usagePanelMachine`), on the picker's button ("Usage machine:
   * <name>") and on the tab panel ("<machine> usage for all accounts"), and
   * with the provider the tab panel shows after it ("<machine> <provider>
   * usage"): what the hint holds between the machine's name and " usage",
   * bb's provider of the selected tab, so no tab is read (the page gives the
   * machine, which tells where the provider starts). `null` for any other
   * element, while the picker shows no machine, and for a hint that does
   * not start with the machine's name (bb's "Provider usage").
   */
  private usageMachineNames(element: Element, english: string): PlaceNames[] | null {
    if (dom.matches(element, USAGE_PANEL_PICKER)) {
      const machine = this.usagePanelMachine(element);
      return machine === null ? null : [machine];
    }
    if (!dom.matches(element, USAGE_PANEL_SELECTOR)) return null;
    const header = dom.maybe.querySelector(dom.parent(element), `:scope > ${USAGE_PANEL_HEADER}`);
    const picker = dom.maybe.querySelector(header, 'button[aria-haspopup="menu"]');
    const machine = header == null || picker == null ? null : this.usagePanelMachine(picker);
    if (machine === null || english === PROVIDER_USAGE || !english.startsWith(`${machine} `)) return null;
    const provider = english.endsWith(USAGE_SUFFIX) ? english.slice(machine.length + 1, english.length - USAGE_SUFFIX.length) : null;
    return provider === null || provider.trim().length === 0 ? [machine] : [machine, [machine, provider]];
  }

  /**
   * The Account Pooler's dialog whose title is `title`: an `h2` that labels
   * a dialog of the plugin (`ACCOUNT_DIALOG_SELECTOR`); `null` for any other
   * element.
   */
  private accountDialogOf(title: Element): Element | null {
    // Asked of every element the walk takes in (`accountDetailsTitle`): it
    // may be a form (`dom`); an `h2` is none.
    if (!dom.matches(title, "h2") || dom.id(title).length === 0) return null;
    const above = dom.parent(title);
    const dialog = above === null ? null : dom.closest(above, ACCOUNT_DIALOG_SELECTOR);
    const ids = dom.maybe.attribute(dialog, "aria-labelledby")?.split(/\s+/) ?? [];
    return ids.includes(dom.id(title)) ? dialog : null;
  }

  /**
   * Whether `element` is the title of the Account Pooler's dialog that
   * shows an account's details (#209), or (with `inside`) a node in it: a
   * title that is the account's label alone, kept as written. The plugin's
   * dialogs share one shell, the sign-in dialog the details dialog's width
   * too, and bb names an account in no marker of the dialog; so the dialog
   * is told by what it holds, the list of the account's facts (`dl`:
   * "Kind", "Priority", "Last used"), which no other dialog of the plugin
   * has (`queueAccountDialog` reads the title again when it comes). Any
   * other title of the plugin's is bb's ("Set priority", "Sign in to
   * Claude") or a sentence around a label (`accountDialogTitle`).
   */
  private accountDetailsTitle(element: Element, inside = true): boolean {
    const title = inside ? dom.closest(element, "h2") : element;
    const dialog = title === null ? null : this.accountDialogOf(title);
    if (dialog === null || dom.querySelector(dialog, "dl") === null) return false;
    return this.englishTextOf(title!, true, NAME_TEXT_LENGTH).trim().length > 0;
  }

  /**
   * The translation of `english`, the text of an Account Pooler dialog's
   * title (`accountDialogOf`, a single text), where bb wrote an account's
   * label into one of its sentences (`ACCOUNT_DIALOG_TITLES`: "Remove
   * <label>?", "Sign in again to <label>"; no other title of the plugin's
   * dialogs has their words): the `account` name hint's with the label
   * between those words, or `null` (English) where no entry gives the
   * title; never an exact key or an ordinary template ("Remove project?"
   * of an account labelled "project"). `undefined` for any other text,
   * bb's own titles ("Sign in to Claude") among them, and for a title the
   * user's own entries translate as a whole (`userLabel`): it is theirs, as
   * in every place of the name hints (#191).
   */
  private accountDialogTitle(node: Text, english: string): string | null | undefined {
    const title = node.parentElement;
    if (title === null || dom.childNodes(title).length !== 1 || this.accountDialogOf(title) === null) return undefined;
    const form = ACCOUNT_DIALOG_TITLES.find(
      ([before, after]) => english.length > before.length + after.length && english.startsWith(before) && english.endsWith(after),
    );
    if (form === undefined) return undefined;
    const label = english.slice(form[0].length, english.length - form[1].length);
    if (label.trim().length === 0 || this.userLabel(node, title, english)) return undefined;
    return this.nameHints?.translate("account", english, label) ?? null;
  }

  /**
   * The translation of `english`, the value of "Last used" in the Account
   * Pooler's details dialog (#231): the `dd`, one text, right after the
   * `dt` that reads "Last used" in bb's English, in the facts' `dl` of a
   * dialog of the plugin (`ACCOUNT_DIALOG_SELECTOR`; no other dialog of
   * the plugin has a `dl`). bb writes there the relative time and, when
   * the plugin knows it, " · " and the machine the account was last used
   * on ("3h ago · Server"). The time is translated by its own entries
   * ("{n}h ago", "just now"), the rest is kept as bb wrote it, so a
   * machine named like a key ("Settings") stays as written; `null`
   * (English) where no entry gives the time. `undefined` for any other
   * text: the time alone and bb's "Never" are labels; a value the user's
   * own entries translate as a whole is theirs (`userLabel`, #191).
   */
  private accountLastUsed(node: Text, english: string): string | null | undefined {
    const value = node.parentElement;
    const time = ACCOUNT_LAST_USED_TIME.exec(english)?.[0];
    if (time === undefined || !this.lastUsedValue(value) || this.userLabel(node, value, english)) return undefined;
    const output = resolveValue(this.dictionary, time, this.templates, this.contextAt(node, value)).output;
    return output === null ? null : `${output}${english.slice(time.length)}`;
  }

  /**
   * The translation of `english`, a recent thread's line on a phone's home
   * screen (`RECENT_THREAD_LINE`, its text or its `title` on `element`):
   * the project and the environment as written, bb's time after them
   * (`RECENT_THREAD_TIME`) by its own entries, as everywhere ("11m ago" →
   * «11 мин назад»), or `null` (English) where none reads it. `undefined`
   * for a line without bb's time at its end (a date the browser wrote, a
   * line of the time alone, which reads as any label), and for one the
   * user's own entries translate as a whole.
   */
  private recentThreadLine(self: Node, element: Element, english: string): string | null | undefined {
    const time = RECENT_THREAD_TIME.exec(english);
    if (time === null || this.userLabel(self, element, english)) return undefined;
    const output = resolveValue(this.dictionary, time[1]!, this.templates, this.contextAt(self, element)).output;
    return output === null ? null : `${english.slice(0, time.index)} · ${output}`;
  }

  /**
   * Whether `element` is the value of "Last used" in the Account Pooler's
   * details dialog (`accountLastUsed`): a `dd` with one text, right after
   * the `dt` that reads "Last used" in bb's English, in a `dl` of a dialog
   * of the plugin.
   */
  private lastUsedValue(element: Element | null): element is Element {
    // Any text's parent: it may be a form (`dom`); a `dd` is none.
    if (element === null || dom.localName(element) !== "dd" || dom.childNodes(element).length !== 1) return false;
    const term = dom.previousElementSibling(element);
    if (term === null || dom.localName(term) !== "dt" || dom.maybe.localName(dom.parent(element)) !== "dl") return false;
    return dom.closest(element, ACCOUNT_DIALOG_SELECTOR) !== null && this.englishTextOf(term) === ACCOUNT_LAST_USED;
  }

  /**
   * The translation of `english`, the text of a notice of the usage panel
   * or Settings → Usage (`USAGE_NOTICE_SELECTOR`, a single text), where bb
   * wrote a machine's name before one of its sentences about the machine's
   * state (`USAGE_NOTICE_ENDINGS`, #219): the `usage-machine` name hint's
   * with that name, kept as written, or `null` (English) where no entry
   * gives the notice. Only there: a provider's message that reads the same
   * ("API endpoint is offline." in an account's note) stays English.
   * bb 0.43 writes its only one ("… Usage will refresh when it
   * reconnects.") into a paragraph of the panel
   * (`USAGE_NOTICE_043_SELECTOR`), read only with the machine its picker
   * shows (`usagePanelMachine`): as one text right in the tab panel,
   * translated the same way; as the name and the sentence in two texts
   * under a provider's heading, both kept English (the name is never read
   * as a key, and no entry gives half a sentence). One text there is a
   * provider's error, a note (`usageNote`).
   * `undefined` for any other text, and for a notice the user's own entries
   * translate as a whole (`userLabel`, #191).
   */
  private usageNotice(node: Text, english: string): string | null | undefined {
    const notice = node.parentElement;
    if (notice === null) return undefined;
    // Any text's parent: it may be a form (`dom`).
    if (dom.matches(notice, USAGE_NOTICE_043_SELECTOR)) return this.usageNotice043(node, notice, english);
    if (dom.childNodes(notice).length !== 1 || !dom.matches(notice, USAGE_NOTICE_SELECTOR)) return undefined;
    const ending = USAGE_NOTICE_ENDINGS.find((end) => english.length > end.length && english.endsWith(end));
    if (ending === undefined) return undefined;
    const name = english.slice(0, english.length - ending.length);
    if (name.trim().length === 0 || this.userLabel(node, notice, english)) return undefined;
    return this.nameHints?.translate("usage-machine", english, name) ?? null;
  }

  /**
   * The translation of `english`, the title or the action's button of a
   * provider's notice in the compose area (`PROVIDER_NOTICE`, #294): the
   * `provider-notice` name hint's with the provider's name kept as written
   * ("Pi not installed", "Install Pi"), or `null` (English) where no entry
   * gives it. The notice is bb's when its description names the same
   * provider (`providerNoticeName`), so a title of another notice that ends
   * the same way ("Pi CLI not installed", #244) goes the usual way.
   * `undefined` for any other text, the button's "Installing…" too, and for
   * a text the user's own entries translate as a whole (`userLabel`).
   */
  private providerNotice(node: Text, english: string): string | null | undefined {
    const parent = node.parentElement;
    if (parent === null || (dom.localName(parent) !== "p" && dom.localName(parent) !== "button")) return undefined;
    const title = dom.matches(parent, PROVIDER_NOTICE_TITLE);
    if (!title && !dom.matches(parent, PROVIDER_NOTICE_BUTTON)) return undefined;
    if (!title && this.setupNoticeProvider(node, parent, english)) return null;
    const notice = this.providerNoticeName(dom.closest(parent, '[role="alert"]')!);
    if (notice === null) return undefined;
    if (english !== (title ? notice.title : `${notice.verb} ${notice.name}`)) return undefined;
    if (this.userLabel(node, parent, english)) return undefined;
    return this.nameHints?.translate("provider-notice", english, notice.name) ?? null;
  }

  /**
   * Whether `node` (`english` as bb wrote it) is the provider's name in the
   * button of a machine provider's notice that needs configuration (#428,
   * root-compose `fo` with the action of `Jc`): bb writes "Configure " and
   * the name as two texts, under the title "<name> needs configuration".
   * The name is kept as written there (a provider named "Settings" is no
   * «Настроить Настройки»); "Configure " is a label like any other.
   */
  private setupNoticeProvider(node: Text, button: Element, english: string): boolean {
    const verb = node.previousSibling;
    if (dom.childNodes(button).length !== 2 || dom.lastChild(button) !== node || dom.maybe.nodeType(verb) !== Node.TEXT_NODE) return false;
    if (this.englishOf(verb as Text) !== SETUP_NOTICE_VERB || english.trim().length === 0) return false;
    // The alert may be a form (`dom`).
    const alert = dom.closest(button, '[role="alert"]');
    const heading = alert === null ? null : dom.querySelector(alert, PROVIDER_NOTICE_OWN_TITLE);
    return heading != null && this.englishTextOf(heading, true).trim() === `${english}${SETUP_NOTICE_TITLE_ENDING}`;
  }

  /**
   * The provider a notice in the compose area (`alert`, the
   * `PROVIDER_NOTICE`'s alert) is about, as bb wrote its name, with the
   * notice's title and the verb of its action, all English: the title is
   * the name and one of `PROVIDER_NOTICE_TITLES`' endings, a text of its
   * own, and the description's first text says the verb, the same name and
   * `PROVIDER_NOTICE_DESCRIPTION` ("Pi not installed", "Install Pi before
   * starting a thread."). `null` for any other notice.
   */
  private providerNoticeName(alert: Element): { name: string; title: string; verb: string } | null {
    const heading = dom.querySelector(alert, PROVIDER_NOTICE_OWN_TITLE);
    const description = dom.maybe.nextElementSibling(heading);
    if (heading == null || description == null || dom.localName(description) !== "p") return null;
    const title = dom.firstChild(heading);
    const first = dom.firstChild(description);
    if (dom.childNodes(heading).length !== 1 || dom.maybe.nodeType(title) !== Node.TEXT_NODE || dom.maybe.nodeType(first) !== Node.TEXT_NODE) return null;
    const english = this.englishOf(title as Text);
    const shape = PROVIDER_NOTICE_TITLES.find(({ ending }) => english.length > ending.length && english.endsWith(ending));
    if (shape === undefined) return null;
    const name = english.slice(0, english.length - shape.ending.length);
    if (name.trim().length === 0) return null;
    if (this.englishOf(first as Text) !== `${shape.verb} ${name}${PROVIDER_NOTICE_DESCRIPTION}`) return null;
    return { name, title: english, verb: shape.verb };
  }

  /**
   * The translation of `english`, a text of the skills plugin (bb 0.52)
   * around a name bb wrote into it (#245): the byline of a skill's card in
   * the registry, "by <source>" (`skillCardByline`), and the note that a
   * file of a skill's page did not load, "Failed to load <path>."
   * (`skillFileError`). By the `skill` name hints with the name as bb wrote
   * it, or `null` (English) where no entry gives the text; never an exact
   * key or an ordinary template (a source named "Settings"). `undefined`
   * for any other text, and for a text the user's own entries translate as
   * a whole (`userLabel`).
   */
  private skillText(node: Text, english: string): string | null | undefined {
    const parent = node.parentElement;
    if (parent === null) return undefined;
    // The name in the placeholder card's words for screen readers ("Loading
    // " and the name, two texts): kept as written, as in the card's hint.
    // Any text's parent: it may be a form (`dom`).
    if (dom.childNodes(parent).length === 2 && dom.lastChild(parent) === node && this.skillLoadingWords(parent)) return null;
    if (dom.childNodes(parent).length !== 1) return undefined;
    const name = this.skillCardByline(parent, english) ?? this.skillFileError(parent, english);
    if (name === null || this.userLabel(node, parent, english)) return undefined;
    return this.nameHints?.translate("skill", english, name) ?? null;
  }

  /**
   * The source in `english`, the text of `element`, when it is the byline
   * of a skill's card in the registry ("by acme/tools", bb 0.52's resource
   * card): a span of its own in a part of the card after its title, not the
   * title (`SKILL_CARD_NAME`), the description (a text right in its part)
   * or the corner's fork button. `null` anywhere else.
   */
  private skillCardByline(element: Element, english: string): string | null {
    if (!english.startsWith(SKILL_BYLINE) || english.length === SKILL_BYLINE.length || dom.localName(element) !== "span") return null;
    const part = dom.parent(element);
    const card = dom.maybe.parent(part);
    if (part == null || card == null || dom.localName(part) !== "span" || dom.childNodes(part).length !== 1) return null;
    // Not the title's part, right after the card's button, nor the corner's.
    if (dom.matches(part, ROW_ACTION) || dom.previousElementSibling(part) === dom.firstElementChild(card) || skillCardOf(part) !== card) return null;
    const name = english.slice(SKILL_BYLINE.length);
    return name.trim().length === 0 || name.length > NAME_TEXT_LENGTH ? null : name;
  }

  /**
   * The providers in `english`, the text of `element`, when it is a tooltip
   * of the skills plugin that names them after bb's words: the "Shared"
   * badge's "Read by <providers>", a disabled menu item's "Bundled with
   * <provider>" (bb 0.52: Radix's tooltip content, marked with the plugin's
   * root, the text right in it). `null` anywhere else, the same words in a
   * card's description, a file's name or a provider's name in a tooltip of
   * several parts too.
   */
  private skillTooltipName(element: Element, english: string): string | null {
    const name = skillTextName(english, SKILL_TEXT_FORMS.slice(2));
    if (name === null || !dom.matches(element, `[role="tooltip"]${SKILLS}`) || !dom.parentMatches(element, TOOLTIP_CONTENT)) return null;
    return name;
  }

  /**
   * The translation of `english`, a text of the skills plugin's tooltip
   * around providers (`skillTooltipName`: its one text, not a part of a
   * tooltip made of several, "Discovered from" + a provider): the `skill`
   * name hints' with the providers as written, or `null` (English).
   * `undefined` for any other text, and for one the user's own entries
   * translate as a whole.
   */
  private skillTooltip(node: Text, english: string): string | null | undefined {
    const parent = node.parentElement;
    if (parent === null || dom.childNodes(parent).length !== 1) return undefined;
    // The provider in the "Imported" badge's tooltip ("Discovered from",
    // its icon, its name): a name, kept as written.
    if (this.discoveredProvider(parent)) return null;
    const name = this.skillTooltipName(parent, english);
    if (name === null) return undefined;
    // The user's own entry for the whole tooltip is theirs, read right here.
    if (this.userLabel(node, parent, english)) {
      return resolveValue(this.dictionary, english, null, this.contextAt(node, parent)).output;
    }
    return this.nameHints?.translate("skill", english, name) ?? null;
  }

  /**
   * Whether `element` is the provider's name in the skills plugin's
   * tooltip "Discovered from" + the provider's icon + its name (bb 0.52
   * `ra`, the "Imported" badge): the last span after the icon's, the first
   * span bb's "Discovered from".
   */
  private discoveredProvider(element: Element): boolean {
    // Any text's parent, its siblings and the parent above: any may be a form (`dom`).
    const icon = dom.previousElementSibling(element);
    const parent = dom.parent(element);
    const tooltip = parent === null ? null : dom.parent(parent);
    if (dom.localName(element) !== "span" || icon === null || !dom.matches(icon, "[data-provider-icon]") || dom.nextElementSibling(element) !== null) {
      return false;
    }
    if (tooltip === null || !dom.matches(tooltip, `[role="tooltip"]${SKILLS}`)) return false;
    const lead = dom.previousElementSibling(icon);
    return lead !== null && this.englishTextOf(lead, true, 40).trim() === SKILL_DISCOVERED_FROM;
  }

  /**
   * The path in `english`, the hint of `element`, when it is the path's
   * button on a skill's page ("Copy skill path: <path>") or its link ("Open
   * <path> in a new tab", bb 0.52's skills plugin, `rc`). `null` anywhere
   * else.
   */
  private skillPathName(element: Element, english: string): string | null {
    if (!dom.matches(element, "button[aria-label], a[href][aria-label]") || dom.closest(element, SKILLS) === null) return null;
    return skillTextName(english, SKILL_TEXT_FORMS.slice(dom.localName(element) === "a" ? 1 : 0, 1 + Number(dom.localName(element) === "a")));
  }

  /**
   * The path in `english`, the text of `element`, when it is the skills
   * plugin's note that a file of a skill's page did not load ("Failed to
   * load SKILL.md.", bb 0.52: a `p` right in an alert, beside its icon).
   * `null` anywhere else.
   */
  private skillFileError(element: Element, english: string): string | null {
    const [before, after] = SKILL_FILE_ERROR;
    if (english.length <= before.length + after.length || !english.startsWith(before) || !english.endsWith(after)) return null;
    if (dom.localName(element) !== "p" || !dom.parentMatches(element, '[role="alert"]') || dom.closest(element, SKILLS) === null) {
      return null;
    }
    const name = english.slice(before.length, english.length - after.length);
    return name.trim().length === 0 || name.length > NAME_TEXT_LENGTH ? null : name;
  }

  /**
   * The translation of `english`, the title of bb's toast after a plugin
   * marketplace is added ("Added <marketplace>", `marketplaceToastName`) or
   * of the dialog that removes one ("Remove <marketplace>?",
   * `marketplaceDialogName`, #246): by the `marketplace` name hints with
   * the marketplace's name as bb wrote it, or `null` (English) where no
   * entry gives the title; never an exact key or an ordinary template (a
   * marketplace named "Settings"). `undefined` for any other text, and for
   * a title the user's own entries translate as a whole (`userLabel`).
   */
  private marketplaceText(node: Text, english: string): string | null | undefined {
    const parent = node.parentElement;
    if (parent === null || dom.childNodes(parent).length !== 1) return undefined;
    const name = this.marketplaceToastName(parent, english) ?? this.marketplaceDialogName(parent, english);
    if (name === null || this.userLabel(node, parent, english)) return undefined;
    return this.nameHints?.translate("marketplace", english, name) ?? null;
  }

  /**
   * The marketplace in `english`, the text of `element`, when it is the
   * title of bb's toast after a marketplace is added: "Added <name>", the
   * toast's description bb's count of the plugins it lists
   * (`MARKETPLACE_ADDED_DESCRIPTION`), which no other toast says. `null`
   * anywhere else.
   */
  private marketplaceToastName(element: Element, english: string): string | null {
    if (!english.startsWith(MARKETPLACE_ADDED) || english.length === MARKETPLACE_ADDED.length || !dom.matches(element, TOAST_TITLE)) {
      return null;
    }
    const toast = dom.closest(element, "[data-sonner-toast]");
    const description = dom.maybe.querySelectorAll(toast, TOAST_DESCRIPTION);
    if (description?.length !== 1) return null;
    if (!MARKETPLACE_ADDED_DESCRIPTION.test(this.englishTextOf(description[0]!, true).trim())) return null;
    const name = english.slice(MARKETPLACE_ADDED.length);
    return name.trim().length === 0 || name.length > NAME_TEXT_LENGTH ? null : name;
  }

  /**
   * The marketplace in `english`, the text of `element`, when it is the
   * title of the dialog that removes a plugin marketplace: "Remove
   * <name>?", the heading that labels a dialog whose description is bb's
   * sentence about removing a marketplace (`MARKETPLACE_REMOVE_DESCRIPTION`),
   * which no other dialog says. `null` anywhere else.
   */
  private marketplaceDialogName(element: Element, english: string): string | null {
    const [before, after] = MARKETPLACE_REMOVE;
    if (english.length <= before.length + after.length || !english.startsWith(before) || !english.endsWith(after)) return null;
    if (!dom.matches(element, "h2[id]")) return null;
    const dialog = dom.closest(element, '[role="dialog"],[role="alertdialog"]');
    if (dialog === null || !(dom.attribute(dialog, "aria-labelledby") ?? "").split(/\s+/).includes(dom.id(element))) return null;
    const described = (dom.attribute(dialog, "aria-describedby") ?? "").split(/\s+/).filter((id) => id.length > 0);
    const description = described.length === 1 ? dom.getElementById(dom.ownerDocument(dialog), described[0]!) : null;
    if (description === null || !dom.contains(dialog, description)) return null;
    if (this.englishTextOf(description, true, MARKETPLACE_REMOVE_DESCRIPTION.length + 1).trim() !== MARKETPLACE_REMOVE_DESCRIPTION) return null;
    const name = english.slice(before.length, english.length - after.length);
    return name.trim().length === 0 || name.length > NAME_TEXT_LENGTH ? null : name;
  }

  /**
   * `usageNotice` in bb 0.43's paragraph `notice` of the usage panel: bb's
   * only sentence there ("<machine> is offline. Usage will refresh when it
   * reconnects."), one text right in the tab panel, the name and the
   * sentence in two texts under a provider's heading.
   */
  private usageNotice043(node: Text, notice: Element, english: string): string | null | undefined {
    const panel = dom.closest(notice, '[role="tabpanel"]');
    const header = dom.maybe.querySelector(dom.maybe.parent(panel), `:scope > ${USAGE_PANEL_HEADER}`);
    const picker = dom.maybe.querySelector(header, 'button[aria-haspopup="menu"]');
    const machine = picker == null ? null : this.usagePanelMachine(picker);
    if (machine === null) return undefined;
    const texts = [...dom.childNodes(notice)];
    if (texts.length !== (dom.parent(notice) === panel ? 1 : 2) || texts.some((text) => dom.nodeType(text) !== Node.TEXT_NODE)) return undefined;
    if (this.englishTextOf(notice, true, NAME_TEXT_LENGTH * 2) !== `${machine}${USAGE_NOTICE_043_ENDING}`) return undefined;
    if (texts.length === 2) return this.englishOf(texts[0] as Text) === machine ? null : undefined;
    // The user's own entry for the whole notice, also one without its last
    // mark: the paragraph is a note otherwise (`usageNote`), which reads
    // whole keys only.
    if (this.userLabel(node, notice, english)) return resolveValue(this.dictionary, english, null, this.contextAt(node, notice)).output;
    return this.nameHints?.translate("usage-machine", english, machine) ?? null;
  }

  /**
   * The name of the project whose row in Settings → Projects holds
   * `element` (`[data-project-row]`: the link "Open <name> settings", the
   * menu "<name> actions"), or whose row `element` drags, the handle right
   * before the row ("Reorder <name>"), as bb wrote it: the first text of
   * the row's link; `null` outside such a row and in the row of Personal,
   * bb's own project, whose hints are bb's labels.
   */
  private projectRowName(element: Element): string | null {
    const next = dom.nextElementSibling(element);
    const row = dom.matches(element, SORT_HANDLE) && dom.maybe.matches(next, PROJECT_ROW) === true ? next : dom.closest(element, PROJECT_ROW);
    const label = dom.maybe.querySelector(row, PROJECT_ROW_NAME);
    if (dom.maybe.closest(label, "a")?.getAttribute("href")?.endsWith(`/${PERSONAL_PROJECT}`) === true) return null;
    if (label == null) return null;
    const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * The machine or the project whose settings page shows `element` among
   * the actions of its header (`[data-testid="page-header-actions"]`, "<name>
   * actions"), and its name as the last crumb shows it (Settings › Machines
   * › <name>, Settings › Projects › <name>), exactly as bb wrote it; `null`
   * anywhere else.
   */
  private settingsPageName(element: Element): { readonly place: "machine" | "project"; readonly name: string } | null {
    const header = dom.maybe.closest(dom.closest(element, PAGE_HEADER_ACTIONS), PAGE_HEADER);
    if (header == null) return null;
    for (const [place, crumb] of PAGE_CRUMBS) {
      const label = dom.querySelector(header, crumb);
      if (label === null) continue;
      const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
      return name.trim().length === 0 ? null : { place, name };
    }
    return null;
  }

  /**
   * The folder whose row on a project's settings page (Settings › Projects ›
   * <project>, a machine's checkout and its extra folders) holds `element`
   * among its controls ("<path> actions"), as the row's description shows
   * its path, exactly as bb wrote it; `null` anywhere else.
   */
  private folderRowPath(element: Element): string | null {
    const path = dom.defaultView(dom.ownerDocument(element)!)?.location.pathname ?? "";
    if (!PROJECT_SETTINGS_PATH.test(path) || dom.closest(element, SETTINGS_CONTROL) === null) return null;
    const row = dom.closest(element, LIST_ITEM);
    if (row === null || dom.querySelector(row, CHECKOUT_BADGE) !== null) return null;
    const own = [...dom.querySelectorAll(row, FOLDER_PATH)].filter((found) => dom.closest(found, LIST_ITEM) === row);
    if (own.length !== 1) return null;
    const name = this.englishTextOf(own[0]!, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * The machine whose checkout of the project a row on a project's settings
   * page shows (Settings › Projects › <project>: each machine's row, its
   * checkout's row nested in it) when `element` is that row's menu
   * ("<machine> checkout actions"): the machine's name as its row shows it,
   * its link to the machine's settings page, exactly as bb wrote it; `null`
   * anywhere else. A folder's row under the machine has the same shape
   * without the badge "main" (`CHECKOUT_BADGE`): its menu reads the
   * folder's path, not the machine (`folderRowPath`).
   */
  private checkoutMachine(element: Element): string | null {
    const path = dom.defaultView(dom.ownerDocument(element)!)?.location.pathname ?? "";
    if (!PROJECT_SETTINGS_PATH.test(path) || !dom.matches(element, 'button[aria-haspopup="menu"]')) return null;
    if (!dom.parentMatches(element, SETTINGS_CONTROL)) return null;
    const row = dom.closest(element, LIST_ITEM);
    if (row === null || dom.querySelector(row, CHECKOUT_BADGE) === null) return null;
    const machineRow = dom.maybe.closest(dom.parent(row), LIST_ITEM);
    if (machineRow == null) return null;
    const links = dom.querySelectorAll(machineRow, CHECKOUT_MACHINE_NAME);
    if (links.length !== 1) return null;
    const name = this.englishTextOf(links[0]!, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * A plugin's item that holds `element` with its name: the card of the
   * plugin catalog (its button "Open <plugin> details", or "<plugin> plugin
   * details" among the installed plugins; its switch "Enable <plugin>" or
   * "Disable <plugin>"; its install button "Install <plugin> — 41
   * installs", "<plugin> installed — Built in", "Cancel installing
   * <plugin>"; `CATALOG_CARD_NAME`), a row of the plugins an author also
   * made (its button "Open <plugin> details", `PLUGIN_ROW_NAME`, in bb's
   * section "More from this author", `inAuthorSection`) or a row of the
   * banner of plugins that are not running (its button "View details for
   * <plugin>", `notRunningName`); the element with the name and the names
   * bb may write into `hint`, as `pluginPageName` gives them. `null`
   * anywhere else.
   */
  private pluginItemName(
    element: Element,
    hint: string,
  ): { readonly heading: Element; readonly names: readonly string[]; readonly id?: string } | null {
    if (!dom.matches(element, "button")) return null;
    const holder = dom.parent(element);
    // The first-run guide's plugin step shows the catalog's cards too
    // ("Turn on <plugin>", "Enable <plugin>", #246).
    const catalog = dom.closest(element, CATALOG_RESULTS) !== null || dom.closest(element, ONBOARDING) !== null;
    let name: Element | null = null;
    // Any other button of a card names the card's plugin: its switch, its
    // install button (also while it installs), in the card's footer. The
    // banner of plugins that are not running stands in the same list, above
    // the cards.
    const card = catalog ? catalogCardOf(element) : null;
    if (catalog && holder !== null && dom.querySelector(holder, CATALOG_CARD_OPEN) === element) {
      name = dom.querySelector(holder, CATALOG_CARD_NAME);
    } else if (card !== null) {
      name = dom.querySelector(card, CATALOG_CARD_NAME);
      // An installed plugin's card names the plugin's id in its wrapper:
      // its switch's hint holds the id, not the name ("Enable
      // account-pool", "Disable acme (error, not running)", #246).
      const id = name === null || !dom.matches(element, 'button[role="switch"]') ? null : installedPluginId(card);
      if (id !== null) return { heading: name!, names: [], id };
    } else if ((holder != null && dom.parentMatches(holder, RESOURCE_ROW)) && dom.firstElementChild(holder) === element) {
      // Only in bb's section "More from this author" (a plugin's page, its
      // pane among the installed plugins): a plugin's own panel or settings
      // may list its own records in the same rows.
      name = this.inAuthorSection(dom.parent(holder)!) ? dom.querySelector(element, PLUGIN_ROW_NAME) : null;
    } else {
      // The banner's row shows the name with no tag beside it: the
      // condition after the name is no tag.
      const banner = this.notRunningName(element);
      if (banner !== null) {
        const text = this.englishTextOf(banner, true, NAME_TEXT_LENGTH);
        return text.trim().length === 0 ? null : { heading: banner, names: [text] };
      }
    }
    return name === null ? null : this.pluginNamesAt(name, hint);
  }

  /**
   * The name in the row of the banner of plugins that are not running
   * (ToolsView of bb 0.52, `inPluginSlot`) whose button is `element`
   * ("View details for <plugin>"): the row (`li`) holds the details (the
   * name, then the condition) and the button last, under the banner's
   * heading, one of bb's captions ("1 plugin isn’t running"). `null`
   * anywhere else.
   */
  private notRunningName(element: Element): Element | null {
    // The parent and its children: any may be a form (`dom`).
    const item = dom.parent(element);
    if (item === null || dom.localName(item) !== "li" || dom.lastElementChild(item) !== element || dom.children(item).length !== 2) return null;
    const name = dom.firstElementChild(dom.firstElementChild(item)!);
    if (name === null || dom.localName(name) !== "p") return null;
    const heading = dom.maybe.querySelector(dom.maybe.closest(dom.parent(item), "section"), ":scope > h2");
    return heading != null && isPluginCaption(this.englishTextOf(heading)) ? name : null;
  }

  /**
   * `row` is one of bb's section "More from this author" (a plugin's page,
   * its pane among the installed plugins; bb 0.52's resource detail
   * section): the section's heading reads so in bb's English.
   */
  private inAuthorSection(row: Element): boolean {
    const label = dom.maybe.querySelector(dom.closest(row, AUTHOR_SECTION), ":scope > div:first-child > h2");
    return label != null && this.englishTextOf(label, true).trim() === "More from this author";
  }

  /**
   * `heading`, an element that shows a plugin's name (a page's heading, a
   * card's or a row's name), and the names bb may write into `hint`: its
   * text, and with a tag right after it ("Experimental") the name with the
   * tag in brackets as the hint spells it ("Account Pooler [Experimental]",
   * also "Notes [experimental]": bb shows the tag capitalized). `null` for
   * an empty name.
   */
  private pluginNamesAt(heading: Element, hint: string): { readonly heading: Element; readonly names: readonly string[] } | null {
    const name = this.englishTextOf(heading, true, NAME_TEXT_LENGTH);
    if (name.trim().length === 0) return null;
    const next = dom.nextElementSibling(heading);
    const tag = next === null ? "" : this.englishTextOf(next, true).trim();
    if (tag.length === 0) return { heading, names: [name] };
    return { heading, names: [name, ...taggedPluginNames(hint, name, tag)] };
  }

  /**
   * The label of the account whose row in the Account Pooler holds
   * `element`: the handle before the row ("Reorder <label>") or a button of
   * the row ("Open <label>", "<label> actions", "Open <label> details"), as
   * the row's first button shows it, exactly as bb wrote it; `null`
   * anywhere else.
   */
  private accountRowName(element: Element): string | null {
    if (!dom.matches(element, "button") || dom.closest(element, ACCOUNT_POOL) === null) return null;
    const handle = dom.matches(element, SORT_HANDLE) ? element : dom.maybe.previousElementSibling(dom.parent(element));
    const body = dom.maybe.nextElementSibling(handle);
    if (handle == null || body == null || !dom.matches(handle, SORT_HANDLE) || dom.maybe.childElementCount(dom.parent(handle)) !== 2) return null;
    if (element !== handle && dom.parent(element) !== body) return null;
    const open = dom.firstElementChild(body);
    const label = open !== null && dom.matches(open, "button[aria-label]") ? dom.querySelector(open, ACCOUNT_LABEL) : null;
    if (label == null) return null;
    const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * The name of the MCP connection whose row's button is `element` ("Open
   * <name>", the MCP gateway's list in Settings → Plugins), as the row shows
   * it above the address, exactly as bb wrote it; `null` anywhere else.
   */
  private connectionRowName(element: Element): string | null {
    if (!dom.matches(element, "li > button:only-child") || dom.closest(element, MCP_GATEWAY) === null) return null;
    const label = dom.querySelector(element, CONNECTION_NAME);
    if (label === null) return null;
    const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * The name of the automation whose row holds `element`, a control at its
   * end ("Enable <name>", "Disable <name>", "<name> actions"), as the row's
   * button shows it; or of the automation whose page's header holds
   * `element`, its menu (`resourcePageName`). Exactly as bb wrote it; `null`
   * anywhere else.
   */
  private automationName(element: Element): string | null {
    const page = this.resourcePageName(element, AUTOMATIONS);
    if (page !== null) return page;
    if (!(dom.matches(element, "button") || lifecycleWrapper(element)) || automationRowAction(element) === null) return null;
    const row = dom.closest(element, RESOURCE_ROW);
    if (row === null || dom.closest(row, AUTOMATIONS) === null) return null;
    const label = dom.querySelector(row, AUTOMATION_ROW_NAME);
    if (label === null) return null;
    const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * The reason in the hint of the wrapper around an automation's switch
   * that bb turned off with one (`lifecycleWrapper`): what follows the
   * switch's own hint and ". " ("Disable Studio. Already ran. Edit to
   * reschedule." around the switch "Disable Studio"), the `{label}` of the
   * place's entries for the wrapper. `null` on any other element and where
   * the wrapper's hint is not the switch's with a reason: no label there,
   * so a name with ". " in it is never split ("Disable QA. Settings" of an
   * automation "QA. Settings" while the row still shows "QA").
   */
  private lifecycleReason(element: Element, english: string): string | null {
    if (!lifecycleWrapper(element)) return null;
    const own = this.englishAttribute(dom.firstElementChild(element)!, "aria-label");
    if (own === null || !english.startsWith(`${own}. `)) return null;
    const reason = english.slice(own.length + 2);
    return reason.length === 0 ? null : reason;
  }

  /**
   * The name of what a page of the plugin `root` shows (a skill, an
   * automation, also while it is edited) when `element` is the menu in its
   * header ("<name> actions"): the header's one heading, exactly as bb
   * wrote it. The menu sits at the end of the header, the heading in its
   * first part (bb 0.52's resource detail header, the only place either
   * plugin renders an `h1`). Told by the markup alone, not the address: bb
   * may show the page in a panel beside a thread, under the thread's URL.
   * `null` anywhere else.
   */
  private resourcePageName(element: Element, root: string): string | null {
    if (!dom.matches(element, 'button[aria-haspopup="menu"]') || dom.closest(element, root) === null) return null;
    const controls = dom.parent(element);
    const header = dom.maybe.parent(controls);
    if (controls == null || header == null || dom.lastElementChild(header) !== controls || dom.firstElementChild(header) === controls) {
      return null;
    }
    const headings = dom.querySelectorAll(header, "h1");
    if (headings.length !== 1 || !dom.contains(dom.firstElementChild(header)!, headings[0]!)) return null;
    const name = this.englishTextOf(headings[0]!, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * The display name of the plugin marketplace whose row in Settings →
   * Plugin marketplaces holds `element`, a control at the row's end (its
   * switch "Enable <marketplace>", "Refresh <marketplace>", "Remove
   * <marketplace>"): the first text of the row's title line, right before
   * the marketplace's id in monospace, exactly as bb wrote it (bb 0.52
   * SettingsView: a `li` of the details, then the controls). `null`
   * anywhere else.
   */
  private marketplaceRowName(element: Element): string | null {
    if (!dom.matches(element, "button")) return null;
    const controls = dom.parent(element);
    const row = controls === null ? null : dom.parent(controls);
    if (row === null || dom.localName(row) !== "li" || dom.children(row).length !== 2 || dom.lastElementChild(row) !== controls) return null;
    const details = dom.firstElementChild(row)!;
    const title = dom.firstElementChild(details);
    const text = title === null ? null : dom.firstChild(title);
    if (text == null || !isMarketplaceTitle(text)) return null;
    const name = this.englishOf(text as Text);
    return name.trim().length === 0 || name.length > NAME_TEXT_LENGTH ? null : name;
  }

  /**
   * The label of the row that `element`, the handle of a list sorted by
   * dragging (dnd-kit's sortable, `SORT_HANDLE`), moves ("Reorder
   * <label>"): the label as the row beside the handle shows it, exactly as
   * bb wrote it, an element of the row with nothing but that text; in
   * bb 0.52 the sidebar's customize lists (its navigation and the thread
   * list's groups), the footer's customize list, the new tab page's
   * actions, Settings → Sidebar footer and the providers. The footer's own
   * icons, which show their label only in a tooltip, name it in the hint
   * alone (`FOOTER_ICON`): `label` is `null`. `null` anywhere else, and
   * where the row shows no such label. A project's handle and an account's
   * are their rows' (`projectRowName`, `accountRowName`).
   *
   * A control of the row (`SORT_ROW_CONTROLS`: "Show <label> in sidebar",
   * "Add <label> to footer", …, #243) names the same label: the row's
   * handle tells it (`sortRowHandle`), its hint as bb wrote it, and the
   * row shows it the same way.
   */
  private sortableLabel(element: Element, english: string): { readonly name: string; readonly label: Element | null } | null {
    const handle = dom.matches(element, SORT_HANDLE) ? element : sortRowHandle(element);
    if (handle === null) return null;
    const hint = handle === element ? english : this.englishAttribute(handle, "aria-label");
    if (hint === null || !hint.startsWith(REORDER_HINT)) return null;
    const name = hint.slice(REORDER_HINT.length);
    if (name.trim().length === 0) return null;
    if (dom.matches(handle, FOOTER_ICON)) return { name, label: null };
    const row = dom.parent(handle);
    if (row === null) return null;
    for (const candidate of dom.querySelectorAll(row, "span,p")) {
      if (dom.childElementCount(candidate) > 0 || dom.contains(handle, candidate) || dom.contains(element, candidate)) continue;
      if (this.englishTextOf(candidate, true, NAME_TEXT_LENGTH) === name) return { name, label: candidate };
    }
    return null;
  }

  /**
   * `name`, a label of bb's or a name as bb wrote it into a hint, as
   * `label`, the element of the place that shows it, shows it: as written
   * where it keeps its text (a name a person gave, a protected area), else
   * as the translator writes its text there (`labelText`: bb's own label in
   * the language's words). Without the element, as a label of its own.
   */
  private shownLabel(name: string, label: Element | null): string {
    if (label === null) return resolveValue(this.dictionary, name, this.templates).output ?? name;
    if (dom.closest(label, PROTECTED_SELECTOR) !== null || this.keptAsWritten(label)) return name;
    const text = dom.firstChild(label);
    if (text === null || dom.nodeType(text) !== Node.TEXT_NODE || dom.childNodes(label).length !== 1) return name;
    return this.labelText(text as Text, name).output ?? name;
  }

  /**
   * The name of the skill whose card in the skills registry holds
   * `element` (the skills plugin's resource card of bb 0.52,
   * `skillCardOf`): its button over the card ("View details for <skill>")
   * or the button in its corner that forks the skill ("Fork <skill> into a
   * new bb skill", its tooltip "Fork <skill>"), as the card's title shows
   * it, exactly as bb wrote it; `null` anywhere else.
   */
  private skillCardName(element: Element): string | null {
    if (!dom.matches(element, "button")) return null;
    const holder = dom.parent(element);
    const card = holder !== null && dom.matches(holder, ROW_ACTION) ? dom.parent(holder) : holder;
    if (card == null || skillCardOf(element) !== card) return null;
    const title = dom.querySelector(card, SKILL_CARD_NAME);
    if (title === null) return null;
    const name = this.englishTextOf(title, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * The name of the registry skill whose placeholder card `element` is
   * while bb forks it (bb 0.52's skills plugin, `_i`: a `role="status"`
   * card, "Loading <skill>"), as the card's words for screen readers write
   * it after bb's "Loading ", exactly as bb wrote it; `null` anywhere else.
   */
  private skillLoadingWords(words: Element): boolean {
    const card = dom.parent(words);
    if (dom.localName(words) !== "span" || card === null || dom.firstElementChild(card) !== words || dom.childNodes(words).length !== 2) return false;
    if (!dom.matches(card, '[role="status"]') || dom.closest(card, SKILLS) === null) return false;
    const lead = dom.firstChild(words)!;
    return dom.nodeType(lead) === Node.TEXT_NODE && dom.nodeType(dom.lastChild(words)!) === Node.TEXT_NODE && this.englishOf(lead as Text) === SKILL_LOADING;
  }

  private skillLoadingName(element: Element): string | null {
    if (!dom.matches(element, "[aria-label]")) return null;
    const words = dom.firstElementChild(element);
    if (words === null || !this.skillLoadingWords(words)) return null;
    const name = this.englishOf(dom.lastChild(words) as Text);
    return name.trim().length === 0 || name.length > NAME_TEXT_LENGTH ? null : name;
  }

  /**
   * The names a skill's badge (bb 0.52's skills plugin: "Included",
   * "Shared", "Imported", "BB Official" beside the skill's name in its
   * row of the library and in the header of its page) may hold in its hint
   * `hint`: the skill's name as the row or the page shows it, exactly as
   * bb wrote it, and for a skill included with a plugin also the plugin
   * bb names after it ("<skill> is included with <plugin> plugin, read by
   * <providers>", "… with <plugin> (<provider> plugin)"; bb's words for
   * the plugin's id). The providers are what is left: the entries' `{label}`,
   * kept as written; for the "Shared" badge also the providers alone, which
   * its tooltip names ("Read by <providers>"). No names (the hint stays
   * English) where the hint does not start with the name the badge stands
   * beside; `null` for any other element.
   */
  private skillBadgeNames(element: Element, hint: string): PlaceNames[] | null {
    const meta = dom.parent(element);
    if (meta == null || !dom.matches(element, "span[aria-label]") || dom.childElementCount(meta) !== 1 || dom.localName(meta) !== "span") return null;
    const name = dom.previousElementSibling(meta);
    if (name === null || !dom.matches(name, SKILL_BADGE_NAME) || dom.maybe.childElementCount(dom.parent(meta)) !== 2) {
      // A badge whose name went (bb took its heading off first) says no
      // name the place shows: English, never another template's reading.
      return dom.closest(element, SKILLS) !== null && SKILL_BADGE_WORDS.some((words) => hint.includes(words)) ? [] : null;
    }
    const skill = this.englishTextOf(name, true, NAME_TEXT_LENGTH);
    if (skill.trim().length === 0 || !hint.startsWith(`${skill} is `)) return [];
    const names: PlaceNames[] = [skill];
    const shared = `${skill}${SKILL_BADGE_SHARED}`;
    if (hint.startsWith(shared) && hint.length > shared.length) names.push(hint.slice(shared.length));
    const included = `${skill}${SKILL_BADGE_INCLUDED}`;
    if (hint.startsWith(included)) {
      const rest = hint.slice(included.length);
      const read = rest.indexOf(SKILL_BADGE_READ_BY);
      if (read > 0) names.push([skill, rest.slice(0, read)]);
      const provider = SKILL_BADGE_PROVIDER_PLUGIN.exec(rest);
      if (provider !== null) names.push([skill, provider[1]!]);
    }
    return names;
  }

  /**
   * The switch in the header of a plugin's settings (Settings → Plugins →
   * <plugin>, bb 0.52 ToolsView, `isPluginSettingsPath`): bb names the
   * plugin by its id there ("Enable account-pool", #246), the address's
   * last part; the heading (`h1`) shows the plugin's name, its tag in a
   * span after it. `null` anywhere else.
   */
  private pluginSettingsSwitch(
    element: Element,
  ): { readonly heading: Element; readonly names: readonly string[]; readonly id: string } | null {
    if (!dom.matches(element, 'button[role="switch"]')) return null;
    const header = dom.parent(element);
    if (header === null || dom.localName(header) !== "header" || dom.lastElementChild(header) !== element) return null;
    const path = dom.defaultView(dom.ownerDocument(element)!)?.location.pathname ?? "";
    const id = pluginIdOfPath(path);
    if (id === null || !isPluginSettingsPath(path)) return null;
    const headings = dom.querySelectorAll(header, "h1");
    if (headings.length !== 1) return null;
    const heading = dom.maybe.localName(headings[0]!.firstElementChild) === "span" ? headings[0]!.firstElementChild! : headings[0]!;
    const name = this.englishTextOf(heading, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : { heading, names: [], id };
  }

  /**
   * The header of a plugin's page (ToolsView of bb 0.52, on `…/plugins/<id>`)
   * that holds `element` among its controls ("<plugin> actions", "<plugin>
   * settings", "Disable <plugin>"), its heading, and the names bb may write
   * into `hint` (`pluginNamesAt`). `null` anywhere else
   * (`pluginHeaderControls`).
   */
  private pluginPageName(
    element: Element,
    hint: string,
  ): { readonly heading: Element; readonly names: readonly string[]; readonly id?: string } | null {
    // The parent and theirs: either may be a form (`dom`).
    const controls = dom.parent(element);
    const header = controls === null ? null : dom.parent(controls);
    const heading = header === null ? null : dom.querySelector(header, "h1");
    if (controls === null || heading === null || pluginHeaderControls(heading) !== controls) return null;
    return this.pluginNamesAt(heading, hint);
  }

  /**
   * `name`, a plugin's name as bb wrote it into a hint of the plugin's page,
   * as the page shows it in `heading`: a third-party plugin's name stays as
   * its author wrote it (`showsPlugin`, the rule of its heading), a
   * built-in plugin's is the dictionary's ("Automations" → «Автоматизации»,
   * the glossary's plugin names; its tag too: "Account Pooler
   * [Experimental]"), and a name no entry knows stays as written.
   */
  private shownPluginName(name: string, heading: Element): string {
    const resolution = resolveValue(this.dictionary, name);
    if (resolution.output === null) return name;
    const text = dom.firstChild(heading) ?? heading;
    const kept =
      this.pluginNames?.userEntry(resolution.entry) === false && this.showsPlugin(resolution.key, text, heading);
    return kept ? name : resolution.output;
  }

  /**
   * The label of bb's own that `node`, its English `english`, shows in bb's
   * path component (`pathComponentLabel`): the component's span alone in
   * the button that opens the path (`PATH_LABEL_SELECTOR`), the text its
   * only node; `null` anywhere else, and where an entry names the text as
   * bb wrote it, marks included (a user's entry, one that keeps it English
   * too): that entry applies as anywhere else.
   */
  private pathLabel(node: Text, english: string): string | null {
    const span = node.parentElement;
    const button = span === null ? null : dom.parent(span);
    if (span === null || button === null || dom.childNodes(span).length !== 1 || !dom.matches(span, PATH_LABEL_SELECTOR)) return null;
    const label = pathComponentLabel(english, dom.attribute(button, "title") ?? "");
    if (label === null || resolveValue(this.dictionary, english, null, this.contextAt(node, span)).hit !== undefined) return null;
    return label;
  }

  /**
   * Translates the row around `node` as one unit, if a row entry matches
   * there (`searchRow`). Whether it did. Where none is shown, the elements
   * searched wait for the row (`rowWaits`): what bb changes there later
   * may complete it.
   */
  private translateRow(node: Text, english: string): boolean {
    // A developer plugin's words are read by exact entries only (#350).
    if (this.rows === null || developerPlugin(node.parentElement)) return false;
    if (!this.rowWord(english) || this.rowMisses.has(node)) return false;
    const { row, searched } = this.searchRow(node);
    if (row !== null) {
      // A piece before it would show a row of its own first, as on a first
      // render (bb filled the row's texts in another order): it goes first.
      const earlier = this.earlierRowWord(node, row, null);
      if (earlier !== null) {
        // Looked at once: one that shows no row of its own now is left.
        if (!this.translateRow(earlier, this.englishOf(earlier))) this.rowMisses.add(earlier);
        // The row it showed holds this word (a count, a fixed value of its
        // own): that row decides, as on a first render.
        if (this.rowOf.has(node)) return true;
        return this.translateRow(node, english);
      }
    }
    const shown = row !== null && this.applyRow(row.found, row.match);
    if (!shown) this.missRow(node, searched);
    if (row !== null && !shown) {
      // A row after it holds a piece of its row ("1 of 2" in a span, bb's
      // "Showing the first " added before the span): on a first render
      // this word comes first. Read again at the end of the flush.
      const later = this.laterRows(node, row);
      for (const other of later) this.staleRows.add(other);
      if (later.length > 0 && node.parentElement !== null) this.touch(node.parentElement, false);
    }
    return shown;
  }

  /**
   * The rows that hold a piece of `row`, the row `word` would show, and
   * that a first render would read after `word`: each has its first
   * translated piece after it (`RowState.lead`), or stands no more where
   * the piece is (`rowHolds`: bb took it off the page and moved the piece
   * on, or rendered its words anew: no order holds between the two then).
   * None where a row before `word` holds one: that one would stand first.
   */
  private laterRows(word: Text, row: FoundRow): RowState[] {
    const later: RowState[] = [];
    for (const text of rowTexts(row)) {
      const other = this.rowOf.get(text);
      if (other === undefined || later.includes(other)) continue;
      if (this.rowHolds(other, text) && !(word.compareDocumentPosition(other.lead) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        return [];
      }
      later.push(other);
    }
    return later;
  }

  /**
   * The row a first render reads before `word` that holds a piece of
   * `row`, the row `word` would show, but `own`: `word` cannot show it
   * then (`applyRow`), and a first render would not either. `null` where
   * none does.
   */
  private holderBefore(word: Text, row: FoundRow, own: RowState | null): RowState | null {
    for (const text of rowTexts(row)) {
      const other = this.rowOf.get(text);
      if (
        other !== undefined &&
        other !== own &&
        this.rowHolds(other, text) &&
        word.compareDocumentPosition(other.lead) & Node.DOCUMENT_POSITION_PRECEDING
      ) {
        return other;
      }
    }
    return null;
  }

  /**
   * The row a row word would show, read from the page as it is, whatever
   * rows stand there: the element of the node and up to `ROW_DEPTH` - 1
   * elements above it are searched, the smallest first. Also the elements
   * searched.
   */
  private searchRow(node: Text): { readonly row: FoundRow | null; readonly searched: readonly Element[] } {
    const rows = this.rows!;
    let container: Element | null = node.parentElement;
    let smaller: Element | null = null;
    const searched: Element[] = [];
    for (let depth = 0; container !== null && depth < ROW_DEPTH; depth += 1) {
      const found = this.rowPieces(container, node);
      // An element larger than a row: none further up is smaller.
      if (found === null) break;
      searched.push(container);
      const match = rows.match(found.pieces, found.at);
      if (match !== null) {
        // An entry made for a trailing slot (`trailingSibling`) holds only
        // in that shape: its last piece the element right after the one of
        // its other pieces, a name kept as written ("Sent to" + a mention).
        // Otherwise the words of a sentence lie together: when the smaller
        // element already held every translated piece, the row's value
        // would come from outside it (a button next to a paragraph): no row.
        // Nor where a translated piece sits in a control that does not
        // hold the whole row (two branches' buttons side by side, #164).
        const shape =
          (match.entry.trailingSibling === true
            ? smaller !== null && trailingSiblingRow(found, match, smaller)
            : smaller === null || !this.translatedMembers(found, match).every((member) => dom.contains(smaller!, member))) &&
          keepsToControls(found, match);
        return { row: shape ? { found, match } : null, searched };
      }
      smaller = container;
      container = container === this.root ? null : dom.parent(container);
    }
    return { row: null, searched };
  }

  /** A row word that found no row: the elements it searched wait for one (`rowWaits`). */
  private missRow(node: Text, searched: readonly Element[]): void {
    this.rowMisses.add(node);
    this.waitIn(searched);
  }

  /** The elements a row word searched wait for its row (`rowWaits`). */
  private waitIn(searched: readonly Element[]): void {
    for (const element of searched) this.rowWaits.add(element);
  }

  /** Whether a text (bb's English) can be a translated piece of some row: worth looking for its row. */
  private rowWord(english: string): boolean {
    return this.rowSlots(english) !== "";
  }

  /** The translated slots a text (bb's English) fits (`RowRules.slotsOf`); `""`: none. */
  private rowSlots(english: string): string {
    if (this.rows === null || english.length > ROW_TEXT_LIMIT) return "";
    let slots = this.rowSlotMemo.get(english);
    if (slots === undefined) {
      slots = this.rows.slotsOf(normalizeKey(english), english);
      if (this.rowSlotMemo.size >= ROW_SLOT_MEMO) this.rowSlotMemo = new Map();
      this.rowSlotMemo.set(english, slots);
    }
    return slots;
  }

  /**
   * The pieces of `container` around `anchor` (`readRow`); `null` when it
   * holds more than a row can or `anchor` is no piece there.
   */
  private rowPieces(container: Element, anchor: Text): RowPieces | null {
    const read = this.rowRead(container);
    const at = read === null ? -1 : read.nodes.indexOf(anchor);
    return at < 0 ? null : { ...read!, at };
  }

  /** `readRow`, once per pass (`rowReadCache`). */
  private rowRead(container: Element): RowRead | null {
    let read = this.rowReadCache.get(container);
    if (read === undefined) {
      read = this.readRow(container);
      this.rowReadCache.set(container, read);
    }
    return read;
  }

  /**
   * Whether `row`, which bb moved, still stands as a first render would
   * show it: the same texts in its element, each with the same English;
   * its first translated piece (`RowState.lead`) finds the same row there
   * (what an entry asks of the shape, a mention's mark, or of a piece, a
   * lock), emptying the same whitespace; and no piece before it would
   * show another row first (`earlierRowWord`). A row bb moved may have
   * changed off the page, where the plugin sees nothing: one that is not
   * found so is taken apart and read again, as on a first render, also
   * where it would have read the same (a first piece deeper than a search
   * reaches). Read once per pass; a row that stands reads its texts again
   * (`rowReads`) and stands in its element again (`standIn`), also one bb
   * took out and put back with it.
   */
  private rowStands(row: RowState): boolean {
    let stands = this.rowsStanding.get(row);
    if (stands === undefined) {
      stands = this.rowReadsAsFound(row);
      this.rowsStanding.set(row, stands);
      if (stands) {
        this.standIn(row);
        for (const text of row.reads) {
          const rows = this.rowReads.get(text);
          if (rows === undefined) this.rowReads.set(text, new Set([row]));
          else rows.add(row);
        }
      }
    }
    return stands;
  }

  /** `rowStands`, read anew. */
  private rowReadsAsFound(row: RowState): boolean {
    const read = this.rowRead(row.container);
    if (
      read === null ||
      read.reads.length !== row.reads.length ||
      !read.reads.every((text, index) => text === row.reads[index] && this.rowEnglishOf(text) === row.english[index])
    ) {
      return false;
    }
    const found = this.searchRow(row.lead).row;
    if (
      found === null ||
      found.found.container !== row.container ||
      found.match.entry !== row.entry ||
      found.found.nodes[found.match.start] !== row.first ||
      (found.match.pieceWise === true) !== row.pieceWise
    ) {
      return false;
    }
    const spaces = this.emptiedSpaces(found.found, found.match);
    if (spaces.length !== row.spaces.length || !spaces.every((space, index) => space === row.spaces[index])) return false;
    return this.earlierRowWord(row.lead, found, row) === null;
  }

  /**
   * A piece of `row`, the row `word` would show, that comes before `word`
   * and would show another row first on a first render: a row word no row
   * translates that finds a row of its own (a thread named "branch" before
   * "assigned to", "New" before it), one that no row read before it holds
   * a piece of (`holderBefore`; `own`, the row `word` shows, aside). `null`
   * where none does. A piece that finds no row of its own, or one that a
   * row read before it holds a piece of, waits where it searched, as on a
   * first render (`missRow`, `waitIn`): when bb adds a row's word there, or
   * that row is taken apart later in the same flush, it looks again (#250).
   */
  private earlierRowWord(word: Text, row: FoundRow, own: RowState | null): Text | null {
    const { found, match } = row;
    for (let index = 0; index < match.texts.length; index += 1) {
      const member = found.nodes[match.start + index]!;
      if (member === word) break;
      if (this.rowMisses.has(member) || this.rowTranslates(member) || !this.rowWord(this.englishOf(member))) continue;
      const { row: other, searched } = this.searchRow(member);
      if (other === null) {
        this.missRow(member, searched);
        continue;
      }
      if (other.found.container === found.container && other.match.entry === match.entry && other.match.start === match.start) {
        continue;
      }
      if (this.holderBefore(member, other, own) === null) return member;
      this.waitIn(searched);
    }
    return null;
  }

  /**
   * The pieces of `container`: its visible text nodes that are not
   * whitespace, in document order, read as bb's English. `null` when it holds
   * more than a row can (`ROW_PIECES`, `rowTextsOf`).
   */
  private readRow(container: Element): RowRead | null {
    // The texts first: an element larger than a row is left before any
    // piece is looked at closely (`lockedPiece`).
    const walked = rowTextsOf(container);
    if (walked === null) return null;
    const reads: Text[] = [];
    const blank: boolean[] = [];
    let count = 0;
    // What is never seen inside was not walked; an element in it has no piece.
    // Any element above a row word: it may be a form (`dom`).
    const unseen = dom.closest(container, INVISIBLE) !== null;
    for (const text of walked) {
      if (unseen || text.parentElement === null) continue;
      const space = this.rowBlank(text, this.englishOf(text));
      reads.push(text);
      blank.push(space);
      if (!space) count += 1;
      if (count > ROW_PIECES) return null;
    }
    const nodes: Text[] = [];
    const pieces: RowPiece[] = [];
    const spaces: Text[][] = [];
    let pending: Text[] = [];
    for (let index = 0; index < reads.length; index += 1) {
      const text = reads[index]!;
      if (blank[index]) {
        pending.push(text);
        continue;
      }
      const english = this.englishOf(text);
      const key = english.length > ROW_TEXT_LIMIT ? null : normalizeKey(english);
      nodes.push(text);
      spaces.push(pending);
      pending = [];
      // Read only where a row would take the piece (`RowPiece.locked`).
      const lock = () => this.lockedPiece(text, text.parentElement!, key);
      pieces.push({
        text: key,
        raw: english,
        get locked() {
          return lock();
        },
      });
    }
    return { container, nodes, pieces, spaces, reads };
  }

  /** The English of a text as a row keeps it (`RowState.english`): no copy of one longer than any piece. */
  private rowEnglishOf(text: Text): string {
    const english = this.englishOf(text);
    if (english.length <= ROW_TEXT_LIMIT) return english;
    return this.rowBlank(text, english) ? LONG_BLANK : LONG_WORDS;
  }

  /**
   * The English of a text bb just changed as a row keeps it
   * (`rowEnglishOf`): bb's text. Of a text longer than any piece (a
   * message bb streams) only its ends are read, as nearly every text has a
   * word at one of them: its data, a copy of it, only where both are
   * whitespace, once per pass (`longBlank`).
   */
  private bbRowEnglish(text: Text): string {
    const length = text.length;
    if (length <= ROW_TEXT_LIMIT) return text.data;
    let blank = this.longBlank.get(text);
    if (blank === undefined) {
      blank =
        isSpace(text.substringData(0, 1).charCodeAt(0)) &&
        isSpace(text.substringData(length - 1, 1).charCodeAt(0)) &&
        !NOT_BLANK.test(text.data);
      this.longBlank.set(text, blank);
    }
    return blank ? LONG_BLANK : LONG_WORDS;
  }

  /**
   * Whether `text`, its English `english`, is whitespace only to a row: a
   * text longer than any piece (a message) is searched once per pass
   * (`longBlank`), however many elements around it rows read.
   */
  private rowBlank(text: Text, english: string): boolean {
    if (english.length <= ROW_TEXT_LIMIT) return blankText(english);
    let blank = this.longBlank.get(text);
    if (blank === undefined) {
      blank = blankText(english);
      this.longBlank.set(text, blank);
    }
    return blank;
  }

  /** The pieces of a match that get a translated slot. */
  private translatedMembers(found: RowPieces, match: RowMatch): Text[] {
    return found.nodes
      .slice(match.start, match.start + match.texts.length)
      .filter((_, index) => match.texts[index] !== null);
  }

  /**
   * bb changed the text `text` (`record`); called for each such record
   * before our pairs are forgotten (`forgetOverwritten`). `memo`: more
   * texts changed in the same records, so what `waitsAbove` walks through
   * is remembered for them.
   *
   * - A text between a row's first piece and its last, in whatever
   *   element of the row's it is (`<span> </span>` that now holds a word),
   *   takes the row apart in the next flush (#228), and so does a
   *   translated piece.
   * - A fixed piece (a command, a thread's title) and a text before or
   *   after the row (a timer) leave it as it is, unless they make other
   *   rows now against what the row read of them (`RowState.english`):
   *   emptied or filled in, or fitting other row slots (`rowSlots`:
   *   "Settings" turned into "branch", which starts a row of its own).
   *   Read again then, the row comes out as it would on a first render. A
   *   row the change leaves standing reads the text as it is now, also
   *   when bb moves it (`rowStands`).
   * - A text no row read matters only where a row word waits for its row
   *   above it (`waitsAbove`): one that turned from whitespace into words
   *   or back (a file's name filled in, a word emptied), or fits other row
   *   slots now, against what it read before, has the element it is in
   *   touched, and a row word that waits above may find its row now
   *   (`rereadRows`, #227).
   *
   * What a text read before is its English: a text of ours that still
   * showed our write stands for the English we wrote it for, so bb writing
   * the user's word for a label as its new English is a change; otherwise
   * bb's old text (`oldValue`), read only where a row word waits above.
   * Elsewhere nothing of the text is read: an agent's streamed words cost
   * a walk up.
   *
   * A row bb took off the page that `text` is no longer in (bb moved the
   * text on to a row it rendered anew) reads it no more: it is let go.
   */
  private rowTextChanged(text: Text, record: MutationRecord, memo: boolean): void {
    if (this.rows === null) return;
    const parent = text.parentElement;
    const rows = this.letGo(text);
    let other = false;
    if (rows !== undefined) {
      // bb wrote it: it reads as bb's from now on.
      const now = this.bbRowEnglish(text);
      for (const row of rows) {
        if (!(row.inside.has(text) && !row.fixed.includes(text))) {
          const index = row.reads.indexOf(text);
          if (index >= 0 && !this.makesOtherRows(row.english[index]!, now)) {
            row.english[index] = now;
            continue;
          }
          other = true;
        }
        this.staleRows.add(row);
      }
    } else if (parent !== null && this.waitsAbove(parent, memo)) {
      const written = this.writtenText.get(text);
      const old = record.oldValue;
      const before = written !== undefined && old === written ? this.originalText.get(text) : old;
      other = before == null || this.makesOtherRows(rowEnglish(before), this.bbRowEnglish(text));
    }
    // A row word that waits above may take it now: looked at in this flush.
    if (other && parent !== null) this.touch(parent, false);
  }

  /**
   * Whether a text that read `before` and reads `now` (as a row keeps
   * them, `rowEnglish`) may make other rows: emptied or filled in, or
   * fitting other row slots.
   */
  private makesOtherRows(before: string, now: string): boolean {
    if (before === now) return false;
    const blank = (english: string) => english === LONG_BLANK || (english !== LONG_WORDS && blankText(english));
    if (blank(before) !== blank(now)) return true;
    const slots = (english: string) => (english === LONG_BLANK || english === LONG_WORDS ? "" : this.rowSlots(english));
    return slots(before) !== slots(now);
  }

  /**
   * Whether a row word waits for its row in `element` or above it
   * (`rowWaits`): what bb changes there may complete the row. With
   * `memo`, the elements walked through are remembered for the records
   * `receive` reads (`waitsSeen`), so each is walked through once.
   */
  private waitsAbove(element: Element, memo: boolean): boolean {
    const seen = this.waitsSeen;
    let waits = false;
    let stop: Element | null = null;
    for (let current: Element | null = element; current !== null; current = current === this.root ? null : dom.parent(current)) {
      const known = memo ? seen.get(current) : undefined;
      if (known !== undefined || this.rowWaits.has(current)) {
        waits = known ?? true;
        stop = current;
        break;
      }
    }
    if (memo) {
      for (let current: Element | null = element; current !== null && current !== stop; current = current === this.root ? null : dom.parent(current)) {
        seen.set(current, waits);
      }
    }
    return waits;
  }

  /**
   * `node`, a piece of `row`, is no longer in the row's element: bb moved
   * it on after it took the element off the page. The row comes apart
   * (`except` is left to the caller), and a row word that waits where the
   * piece is now may take it, in this flush (`rereadRows`): a mention
   * bb moved on to another "Sent to".
   */
  private leftRow(node: Text, row: RowState, except: Text | null): void {
    this.dissolveRow(row, except);
    if (node.parentElement !== null) this.touch(node.parentElement, false);
  }

  /**
   * The rows that read `text` (`rowReads`), without those bb took off the
   * page that no longer hold it (`rowHolds`: bb moved it on, a timer into
   * a row it rendered anew or out of every row, or rendered the row's
   * words anew around it): they are let go, so a text keeps no row bb
   * dropped. A row bb puts back with the text reads it again
   * (`rowStands`).
   */
  private letGo(text: Text): Set<RowState> | undefined {
    const rows = this.rowReads.get(text);
    if (rows === undefined) return undefined;
    for (const row of rows) if (!this.rowHolds(row, text)) rows.delete(row);
    if (rows.size > 0) return rows;
    this.rowReads.delete(text);
    return undefined;
  }

  /**
   * Whether `row` still reads `text` where it stands: the text and the
   * row's first translated piece (`RowState.lead`) are both in its
   * element. A row bb took off the page and changed there, unseen, may
   * hold neither (bb rendered its words anew and dropped the old ones): no
   * order holds with it then, and it reads the text no more.
   */
  private rowHolds(row: RowState, text: Text): boolean {
    // A row's element may be a form (`dom`).
    return dom.contains(row.container, text) && dom.contains(row.container, row.lead);
  }

  /**
   * Remembers that bb changed something in `element` for the next flush:
   * `structural` when it added or removed a node there (`rereadRows`).
   */
  private touch(element: Element, structural: boolean): void {
    if (this.rows !== null) this.touched.add(element, structural);
  }

  /**
   * Reads the rows around bb's changes again, as a first render of the
   * page as it is now would read them (#227, #228). Walking up from each
   * element bb changed (`touched`), also one bb took off the page:
   *
   * - a row in an element where bb added or removed a node is taken
   *   apart, also where bb moved one of its pieces out before it removed
   *   the element, and so are the rows bb changed a text of (`staleRows`);
   * - an element where a row word waits for its row (`rowWaits`) is read
   *   again whole, and so is the element of every row taken apart, and
   *   every element above it where a row word waits: a value bb rendered
   *   after its row's words, filled into an empty text or added in an
   *   element of its own, at any depth, completes the row so, whether or
   *   not it has a translation of its own, and so do words bb added in
   *   front of a row's ("Showing the first " before "1 of 2").
   *
   * Each row word read there looks for its row (`searchRow`) without
   * writing: one that finds none waits again (`missRow`); a row that
   * stands where it would take a piece is taken apart, and its element
   * read, when the row word comes before that row's first translated
   * piece (`RowState.lead`): on a first render it would be read first.
   * Then the pieces of the rows taken apart and the row words that find
   * a row are translated in document order, each as on a first render.
   * Only elements bb changed and the elements above them are looked at,
   * each once per flush, and only where a row stands or waits, so a
   * change elsewhere (a list of labels, an agent's streamed words) reads
   * nothing; each element read is read once (`rowReadCache`).
   */
  private rereadRows(stale: ReadonlySet<RowState>, touched: Touched): void {
    if (this.rows === null || (stale.size === 0 && touched.size === 0)) return;
    // Nothing is allocated until a row or a row word turns up: a change
    // far from rows costs a walk up.
    let apart: RowState[] | null = stale.size === 0 ? null : [...stale];
    let pending: Element[] | null = null;
    /**
     * The elements walked through, and whether as an element bb added or
     * removed a node in; not needed for one element bb changed.
     */
    const walked = touched.size > 1 ? new Map<Element, boolean>() : null;
    for (let index = 0; index < touched.size; index += 1) {
      const structural = touched.structural(index);
      for (let current: Element | null = touched.element(index); current !== null; current = current === this.root ? null : dom.parent(current)) {
        const before = walked?.get(current);
        // The elements above were walked through already, at least as far.
        if (before === true || (before === false && !structural)) break;
        if (before === undefined && this.rowWaits.has(current)) (pending ??= []).push(current);
        walked?.set(current, structural);
        if (structural) {
          const rows = this.rowsIn.get(current);
          if (rows !== undefined) for (const row of rows) (apart ??= []).push(row);
        }
      }
    }
    if (apart === null && pending === null) return;
    apart ??= [];
    pending ??= [];
    /** The texts translated again, as on a first render. */
    const again = new Set<Text>();
    /** The row words to look for their rows: each once, and again where a row it depends on comes apart. */
    const words: Text[] = [];
    const listed = new Set<Text>();
    /** The words listed that looked for their row already. */
    const looked = new Set<Text>();
    const list = (word: Text) => {
      if (listed.has(word)) return;
      listed.add(word);
      words.push(word);
    };
    const lookAgain = (word: Text) => {
      if (!listed.has(word)) list(word);
      else if (looked.delete(word)) words.push(word);
    };
    /**
     * The words whose row a row read before them holds a piece of
     * (`holderBefore`), by that row: they look again where it comes apart
     * later in this pass, also when the element they were read from was
     * read already (#250).
     */
    const yielded = new Map<RowState, Text[]>();
    const takenApart = new Set<RowState>();
    /** The elements walked through for a row word that waits there. */
    const climbed = new Set<Element>();
    const climb = (from: Element | null) => {
      for (let current = from; current !== null && !climbed.has(current); current = current === this.root ? null : dom.parent(current)) {
        climbed.add(current);
        if (this.rowWaits.has(current)) pending.push(current);
      }
    };
    const takeApart = (row: RowState) => {
      if (takenApart.has(row)) return;
      takenApart.add(row);
      for (const member of this.takeApartRow(row, null)) {
        again.add(member);
        if (this.rowWord(this.englishOf(member))) lookAgain(member);
        // A row word that waits between the piece and the row's element,
        // which may be too large to read whole now, may take it (#250).
        climb(member.parentElement);
      }
      for (const word of yielded.get(row) ?? []) lookAgain(word);
      pending.push(row.container);
      // A row word that waits above may take a piece the row held (a
      // thread's name that "New branch" held, for "assigned to parent").
      climb(row.container === this.root ? null : dom.parent(row.container));
    };
    // Each row, element and word on its own: what goes wrong for one on a
    // page with a form whose controls hide its members ends with it
    // (`survive`).
    for (const row of apart) {
      try {
        takeApart(row);
      } catch (error) {
        this.survive(error, row.container);
      }
    }
    const read = new Set<Element>();
    let next = 0;
    while (pending.length > 0 || next < words.length) {
      const element = pending.pop();
      if (element !== undefined) {
        if (read.has(element) || !dom.isConnected(element)) continue;
        read.add(element);
        try {
          this.rowWordsIn(element, list);
        } catch (error) {
          this.survive(error, element);
        }
        continue;
      }
      const word = words[next]!;
      next += 1;
      looked.add(word);
      if (!word.isConnected || this.rowTranslates(word)) continue;
      try {
        this.readRowWord(word, again, yielded, takeApart);
      } catch (error) {
        this.survive(error, word);
      }
    }
    const ordered = [...again]
      .filter((word) => word.isConnected)
      .sort((left, right) => (left.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    for (const word of ordered) {
      if (word.isConnected && !this.rowOf.has(word)) {
        try {
          this.translateTextNode(word, "row");
        } catch (error) {
          this.survive(error, word);
        }
      }
    }
  }

  /** `rereadRows` for the row word `word`: its row, read as on a first render. */
  private readRowWord(
    word: Text,
    again: Set<Text>,
    yielded: Map<RowState, Text[]>,
    takeApart: (row: RowState) => void,
  ): void {
    const { row, searched } = this.searchRow(word);
    if (row === null) {
      this.missRow(word, searched);
      return;
    }
    again.add(word);
    // A row read before it holds a piece of its row: it waits, and looks
    // again if that row is taken apart later in this flush (#250).
    const holder = this.holderBefore(word, row, this.rowOf.get(word) ?? null);
    if (holder !== null) {
      this.waitIn(searched);
      const waiting = yielded.get(holder);
      if (waiting === undefined) yielded.set(holder, [word]);
      else waiting.push(word);
    }
    for (const other of this.laterRows(word, row)) takeApart(other);
  }

  /**
   * Reads `element` for `rereadRows`: lists its row words (texts outside a
   * protected area that read as a row's word) that no row translates: a
   * fixed piece of a row is one of them, since it may be a translated
   * piece of another row that a first render reads first (a thread named
   * "branch" after "New"). It waits no longer: a row word that finds no
   * row again makes it wait anew. An element with more texts than a row
   * can hold gives nothing.
   */
  private rowWordsIn(element: Element, list: (word: Text) => void): void {
    this.rowWaits.delete(element);
    const walked = rowTextsOf(element);
    if (walked === null) return;
    const found: Text[] = [];
    for (const text of walked) {
      if (this.rowTranslates(text)) continue;
      const parent = text.parentElement;
      if (parent === null || !this.rowWord(this.englishOf(text))) continue;
      if (dom.closest(parent, INVISIBLE) !== null || dom.closest(parent, PROTECTED_SELECTOR) !== null) continue;
      found.push(text);
    }
    for (const text of found) list(text);
  }

  /** Whether a row the plugin shows translates `text`: it is a piece of one, not a fixed one. */
  private rowTranslates(text: Text): boolean {
    const row = this.rowOf.get(text);
    return row !== undefined && !row.fixed.includes(text);
  }

  /**
   * Whether only a fixed slot may take this piece: it is in a protected
   * subtree, a name a person gave, translation is off there, or it is a
   * plugin name where bb shows the plugin. Read once per pass
   * (`rowLocks`).
   */
  private lockedPiece(text: Text, parent: Element, key: string | null): boolean {
    let locked = this.rowLocks.get(text);
    if (locked === undefined) {
      locked = this.locksPiece(text, parent, key);
      this.rowLocks.set(text, locked);
    }
    return locked;
  }

  /** `lockedPiece`, read from the page; `key` is the text's key. */
  private locksPiece(text: Text, parent: Element, key: string | null): boolean {
    // A row piece's parent: it may be a form (`dom`).
    if (dom.closest(parent, PROTECTED_SELECTOR) !== null || dom.closest(parent, ATTRIBUTE_PROTECTED_SELECTOR) !== null) {
      return true;
    }
    // A developer plugin's words: no row reads them, also one that starts
    // outside its surface (#350).
    if (this.keptAsWritten(parent) || isMarketplaceTitle(text) || developerPlugin(parent)) return true;
    const english = this.englishOf(text);
    if (this.approvalLine(parent) || this.providerTitle(parent, english) || this.agentWords(parent, english)) return true;
    const sentence = this.sentenceOf(text);
    if (sentence?.names[sentence.at] === true) return true;
    return key !== null && this.pluginNames?.has(key) === true && this.showsPlugin(key, text, parent);
  }

  /**
   * `keptAsWritten` (the function), except where bb itself names a
   * machine (`namedByBb`): that is bb's label, translated as one.
   */
  private keptAsWritten(element: Element | null): boolean {
    if (element === null) return false;
    return this.inPersonsName(element) || translationOff(element);
  }

  /** `keptAsWritten` for `element` and everything inside it. */
  private keptThroughout(element: Element): boolean {
    return this.inPersonsName(element) || translationOffThroughout(element);
  }

  /**
   * Whether a text in `parent` keeps bb's English: `keptAsWritten`, or a
   * protected area (`inProtectedArea`).
   */
  private keepsEnglish(parent: Element | null): boolean {
    return parent !== null && (this.keptAsWritten(parent) || inProtectedArea(parent));
  }

  /**
   * Whether `element` is (or is inside) a name a person gave: a place of
   * `USER_CONTENT_SELECTOR`; a machine's name in a machine picker
   * (`machineInPicker`) or a usage location's in a picker of the usage
   * panel or Settings → Usage (`usageLocationShown`), which only bb's label
   * of the picker tells apart; or the title of an Account Pooler's dialog
   * that shows an account's details (`accountDetailsTitle`).
   */
  private inPersonsName(element: Element): boolean {
    // What the walk knows (#402): asked of every text and hint it reaches,
    // the selectors' lists on every ancestor were most of its time.
    const epoch = this.pageEpoch;
    if (this.walkDepth > 0 && this.clearOfNames.get(element) === epoch) return false;
    for (let name = closestOf(element, USER_CONTENT_SELECTOR); name !== null; ) {
      if (!this.namedByBb(name)) return true;
      const above = dom.parent(name);
      name = above === null ? null : closestOf(above, USER_CONTENT_SELECTOR);
    }
    for (let picked = closestOf(element, PICKER_NAMES); picked !== null; ) {
      if (this.pickerShowsName(picked)) return true;
      const above = dom.parent(picked);
      picked = above === null ? null : closestOf(above, PICKER_NAMES);
    }
    if (this.accountDetailsTitle(element)) return true;
    if (this.walkDepth > 0 && this.pageEpoch === epoch) this.knowClearOfNames(element, epoch);
    return false;
  }

  /**
   * Notes that `element` is no name a person gave nor inside one
   * (`inPersonsName` false at `epoch`), and so are its ancestors, up to the
   * closest `h2`: an account's title is looked for there only
   * (`accountDetailsTitle`), so nothing is known of the ancestors above it.
   * Each ancestor as the prototypes have it: one may be a form (`dom`).
   */
  private knowClearOfNames(element: Element, epoch: number): void {
    for (let current: Element | null = element; current !== null; current = dom.parent(current)) {
      if (this.clearOfNames.get(current) === epoch) return;
      this.clearOfNames.set(current, epoch);
      // Any element `closest("h2")` can stop at (an HTML one of any case).
      if (dom.localName(current).toLowerCase() === "h2") return;
    }
  }

  /**
   * Whether `element`, the media viewer's title or its image or video
   * (`MEDIA_VIEWER_SELECTOR`, #440), shows bb's words, read in English by
   * the pair of the viewer's title and its medium's name: a viewer without
   * one (bb's status while an image loads) and a video, an attachment's,
   * have bb's title; one of bb's titles with the name bb gives
   * its medium there (`MEDIA_VIEWER_FALLBACKS`: "Expanded image preview"
   * and "Expanded image"); a viewed or generated image's name, both alike
   * (`MEDIA_VIEWER_LEADS` before a file's name, no folder); a title that
   * names no medium (a plugin's screenshots, a diff's image: bb's words
   * around the name, read by their templates) and its medium (a plugin's
   * screenshot). The rest is a name or an agent's words, kept as written:
   * a title that repeats its medium's name (a file preview's path), the
   * medium under an attachment's or the timeline's title
   * (`MEDIA_VIEWER_NAMED_TITLES`, whatever it reads) or under another of
   * bb's titles that is not its own, and under a diff's title (the path
   * the title holds).
   */
  private mediaViewerByBb(element: Element): boolean {
    // A viewer's children may be forms (`dom`).
    const viewer = dom.parent(element);
    if (viewer === null) return true;
    const heading = dom.querySelector(viewer, ":scope > h2");
    const medium = dom.querySelector(viewer, ":scope > img, :scope > video");
    if (medium !== null && dom.localName(medium) === "video") return element === heading;
    const title = heading === null ? null : this.englishTextOf(heading, true, NAME_TEXT_LENGTH);
    const name = medium === null ? null : this.originalAttribute(medium, "alt");
    if (title === null || name === null) return true;
    // One text in both: a file preview's path, a viewed image.
    if (title === name) return viewedImage(title);
    if (element === heading) return true;
    if (MEDIA_VIEWER_NAMED_TITLES.includes(title)) return false;
    const fallback = MEDIA_VIEWER_FALLBACKS.get(title);
    if (fallback !== undefined) return name === fallback;
    return !(title.endsWith(MEDIA_VIEWER_DIFF_TITLE) && name.startsWith(title.slice(0, -MEDIA_VIEWER_DIFF_TITLE.length)));
  }

  /**
   * Whether `element`, a place of `USER_CONTENT_SELECTOR`, holds bb's own
   * words: the name of a machine's group that bb gives a machine it no
   * longer knows ("Unknown machine", `MACHINE_NAME_FALLBACKS`), the name of
   * an archived group's project it does not know ("Unknown project",
   * `PROJECT_NAME_FALLBACKS`), the plan bb gives an Account Pooler's
   * account whose provider names none ("API key", "OAuth",
   * `ACCOUNT_PLAN_FALLBACKS`), bb's
   * "Loading…" or "No machines" where a new tab's terminal shows its
   * machine as a plain value (`TERMINAL_HOST_FALLBACKS`; the menu's button
   * always names a machine), or the
   * label of a question's tab that bb gives a question without a short
   * label in its tab ("Question 2" on the second, `questionTabFallback`).
   * Read in English, exactly
   * as written: the translation of ours there must not hide it, and a
   * machine named "Unknown  machine" is a name. A commit's sha and
   * subject (`COMMIT_SELECTOR`) are a commit's only while the sha, their
   * element's first child, reads a short sha (`SHORT_SHA`); anything else
   * in that shape is bb's. The project button's labels after its Folder
   * icon (`PROJECT_CONTROL_LABEL_SELECTOR`) are bb's Personal or "All
   * projects" outside the new thread screen when `projectFilterByBb` says so.
   * In the composer's typeahead menus (`MENTION_MENU_SELECTOR`) a row's
   * label is never bb's (a name, a command's name); bb's are a group's
   * heading but a third-party provider's label (`mentionHeadingByBb`,
   * #312), a command's description and argument hint in bb's group of
   * built-in commands (#313), and the subtitle of bb's Tasks provider's
   * item, whose status the translator reads (`mentionTaskSubtitle`).
   * bb's own words in a place of #359: "No goal objective." for a Codex
   * goal without one (`GOAL_OBJECTIVE_FALLBACK`), the "<n> questions" a
   * plugin titles its request with (`questionShellByBb`), and "Workflow
   * run", the workflows plugin's title of a run's panel tab; and of #364,
   * the plugin's "Other work", the last phase of a run's progress
   * (`workflowPhaseByBb`).
   */
  private namedByBb(element: Element): boolean {
    if (dom.matches(element, MENTION_MENU_SELECTOR)) return this.mentionSlotByBb(element);
    // The media viewer's title and media: names, or bb's words (#440).
    if (dom.matches(element, MEDIA_VIEWER_SELECTOR)) return this.mediaViewerByBb(element);
    if (dom.matches(element, OUTLINE_PREVIEW)) return OUTLINE_PREVIEW_FALLBACK.test(this.englishTextOf(element, true));
    // Codex's goal without an objective, a plugin's question shell titled
    // with its count, a run's panel tab without the run's name (#359).
    if (dom.matches(element, GOAL_OBJECTIVE_SELECTOR)) return this.englishTextOf(element, true) === GOAL_OBJECTIVE_FALLBACK;
    if (dom.matches(element, QUESTION_REQUEST_WORDS_SELECTOR)) {
      return dom.localName(element) === "button" && this.questionShellByBb(dom.closest(element, QUESTION_SHELL_SELECTOR));
    }
    if (dom.matches(element, WORKFLOW_NAME_SELECTOR)) {
      return dom.closest(element, "[data-tab-pill]") !== null && this.englishTextOf(element, true) === WORKFLOW_TAB_FALLBACK;
    }
    if (dom.matches(element, WORKFLOW_PROGRESS_WORDS_SELECTOR)) return this.workflowPhaseByBb(element);
    if (dom.matches(element, PROJECT_CONTROL_LABEL_SELECTOR)) {
      const control = dom.closest(element, PROJECT_CONTROL);
      return control !== null && dom.closest(control, NEW_THREAD_FOOTER) === null && this.projectFilterByBb(control);
    }
    if (dom.matches(element, COMMIT_SELECTOR)) {
      const sha = dom.maybe.firstElementChild(dom.parent(element));
      return sha == null || !SHORT_SHA.test(this.englishTextOf(sha, true));
    }
    if (dom.matches(element, MACHINE_GROUP_NAME_SELECTOR) || dom.matches(element, MACHINE_CUSTOMIZE_NAME_SELECTOR)) {
      return MACHINE_NAME_FALLBACKS.includes(this.englishTextOf(element, true));
    }
    if (dom.matches(element, STORAGE_COLD_TITLE_SELECTOR)) {
      return STORAGE_TITLE_FALLBACKS.includes(this.englishTextOf(element, true));
    }
    if (dom.matches(element, ARCHIVED_GROUP_NAME_SELECTOR)) {
      return PROJECT_NAME_FALLBACKS.includes(this.englishTextOf(element, true));
    }
    if (dom.matches(element, ACCOUNT_PLAN_SELECTOR)) {
      return ACCOUNT_PLAN_FALLBACKS.includes(this.englishTextOf(element, true));
    }
    if (dom.closest(element, TERMINAL_HOST_SELECTOR) !== null) {
      return dom.closest(element, TERMINAL_HOST_DISPLAY) !== null && TERMINAL_HOST_FALLBACKS.includes(this.englishTextOf(element, true));
    }
    if (!dom.matches(element, QUESTION_TAB_LABEL_SELECTOR)) return false;
    const tab = dom.closest(element, "button") as HTMLButtonElement | null;
    const tabs = dom.closest(element, "[data-question-tabs]");
    if (tab === null || tabs === null) return false;
    const position = [...dom.querySelectorAll(tabs, "button")].indexOf(tab) + 1;
    return position > 0 && this.questionLabelByBb(element, this.englishTextOf(element, true), position);
  }

  /**
   * Whether `element`, a word of a workflow's progress
   * (`WORKFLOW_PROGRESS_WORDS_SELECTOR`, #364), is the workflows plugin's
   * own title of the phase it gathers a run's calls of no phase in, "Other
   * work" (`WORKFLOW_UNPHASED_TITLE`, workflows `de`): the title of a phase
   * with agents in the plugin's progress (`PLUGIN_AGENTS_PHASE_TITLE_SELECTOR`)
   * that reads so, with no phase after it, as the plugin adds it only for
   * such calls and always last. Read in English, exactly as written. A
   * phase a workflow's author named so stays theirs while it has no agents
   * or another phase follows (`rereadWorkflowPhases`); only the author's
   * last phase of that name, with agents and no call of no phase, reads as
   * the plugin's. thread-detail's progress, a provider's workflow, has no
   * phase of bb's.
   */
  private workflowPhaseByBb(element: Element): boolean {
    if (!dom.matches(element, PLUGIN_AGENTS_PHASE_TITLE_SELECTOR) || this.englishTextOf(element, true) !== WORKFLOW_UNPHASED_TITLE) {
      return false;
    }
    const group = dom.closest(element, PLUGIN_WORKFLOW_GROUP);
    if (group === null) return false;
    for (let later = dom.nextElementSibling(group); later !== null; later = dom.nextElementSibling(later)) {
      if (dom.querySelector(later, PHASE_TITLE_IN_GROUP) !== null) return false;
    }
    return true;
  }

  /**
   * When bb adds a group to the workflows plugin's progress
   * (`PLUGIN_WORKFLOW_GROUP`: a phase the workflow started after the
   * others): the titles of the phases before it are read again, as a phase
   * "Other work" that was the last is the author's now (`workflowPhaseByBb`).
   */
  private rereadWorkflowPhases(element: Element): void {
    // Any walk's root and its siblings, as the prototypes have them: one
    // may be a form (`dom`).
    if (!dom.matches(element, PLUGIN_WORKFLOW_GROUP)) return;
    for (let earlier = dom.previousElementSibling(element); earlier !== null; earlier = dom.previousElementSibling(earlier)) {
      const title = dom.querySelector(earlier, PHASE_TITLE_IN_GROUP);
      if (title === null) continue;
      for (const child of dom.childNodes(title)) {
        if (dom.nodeType(child) === Node.TEXT_NODE) this.translateTextNode(child as Text);
      }
    }
  }

  /**
   * Whether `label`, the short label of the question at `position` (1 for
   * the first) in the form that holds `element` (`QUESTION_FORM_SELECTOR`),
   * is bb's own, "Question <position>" (`questionTabFallback`): in bb's
   * question card, which writes it for a question the agent gave no short
   * label, and in Codex's form, which labels every question so (#359,
   * provider-codex `dr`). ask-user-question's short label is the agent's
   * header, always; a Pi extension's choice has one question, no tab.
   */
  private questionLabelByBb(element: Element, label: string, position: number): boolean {
    if (label !== questionTabFallback(position)) return false;
    const form = dom.closest(element, QUESTION_FORM_SELECTOR);
    if (form === null) return false;
    if (dom.matches(form, QUESTION_CARD_SELECTOR)) return true;
    const request = dom.closest(form, PLUGIN_REQUEST);
    return request !== null && dom.attribute(request, "data-request-kind") === CODEX_QUESTION_REQUEST;
  }

  /**
   * Whether `english`, the text or the `title` of `element`, is the reason
   * the agent's provider gave for an approval: it is the title of the
   * approval card or of the plan card (`APPROVAL_TITLE_SELECTOR`) and not
   * one of bb's own titles there (approval-card.ts; the plan card's
   * `PLAN_REVIEW_TITLE`; a tool's label built from the tool the card asks
   * for, `cardToolName`), read exactly as written.
   */
  private providerTitle(element: Element, english: string): boolean {
    // Any text's parent or element with a hint: it may be a form (`dom`).
    if (!dom.matches(element, APPROVAL_TITLE_SELECTOR)) return false;
    if (dom.closest(element, PLAN_REVIEW_CARD_SELECTOR) !== null) return english !== PLAN_REVIEW_TITLE;
    const card = dom.closest(element, APPROVAL_CARD_SELECTOR);
    return card !== null && !isBbApprovalTitle(english, approvalKind(card)) && this.askedToolLabel(card, english) === null;
  }

  /**
   * The tool's name in `english`, the text or the `title` of `element` as
   * bb wrote it, where it is the label a provider built from the name of
   * the tool an approval card asks for (#379, bb 0.52 thread-detail `Cm`:
   * the card's title without a reason is the tool's running label,
   * "Running <tool>"): the card's title (`APPROVAL_TITLE_SELECTOR`), or the
   * prompt beside a child's card in its parent (`CHILD_PROMPT_SELECTOR`,
   * `Fm`), and the same prompt beside the child's title without its card
   * once a card of the child showed it so (#384, `childToolName`). The
   * name hints of `tool-row` read it. `null` anywhere else, and for a
   * reason the provider gave that reads so ("Running tests" where the card
   * asks for another tool).
   */
  private cardToolName(element: Element, english: string): string | null {
    if (!english.startsWith(RUNNING_TOOL)) return null;
    let card: Element | null = null;
    if (dom.matches(element, APPROVAL_TITLE_SELECTOR)) card = dom.closest(element, APPROVAL_CARD_SELECTOR);
    else if (dom.matches(element, CHILD_PROMPT_SELECTOR)) card = childCard(element);
    const tool =
      card === null
        ? this.childToolName(element, english)
        : dom.matches(card, APPROVAL_CARD_SELECTOR)
          ? this.askedToolLabel(card, english)
          : null;
    // An exact entry of the label reads it as a label like any other (bb's
    // "Running command", the user's own entry).
    return tool !== null && resolveValue(this.dictionary, english, null, null).via === undefined ? tool : null;
  }

  /**
   * Notes what a child's card in a parent's panel told of `english`, the
   * prompt `prompt` beside it that reads "Running …" (#384,
   * `CHILD_PROMPT_SELECTOR`): `label`, the tool's running label for the
   * tool the card's ask names, is kept for the child; otherwise a label
   * noted before for the same prompt is given up (the child's provider
   * gave that reason now). The child's id comes from the link to it right
   * before the prompt (`p > a + span`: `/threads/<id>` or
   * `/projects/<project>/threads/<id>`).
   */
  private noteChildToolPrompt(prompt: Element, english: string, label: boolean): void {
    const link = dom.previousElementSibling(prompt);
    if (link === null || dom.tagName(link) !== "A") return;
    const id = CHILD_THREAD_HREF.exec(dom.attribute(link, "href") ?? "")?.[1];
    if (id === undefined) return;
    const noted = this.confirmedToolPrompts.get(id);
    if (!label) {
      noted?.delete(english);
      return;
    }
    if (noted !== undefined) {
      noted.add(english);
      return;
    }
    if (this.confirmedToolPrompts.size >= CONFIRMED_CHILDREN) {
      const oldest = this.confirmedToolPrompts.keys().next();
      if (oldest.done !== true) this.confirmedToolPrompts.delete(oldest.value);
    }
    this.confirmedToolPrompts.set(id, new Set([english]));
  }

  /**
   * The tool's name in `english`, the prompt of a waiting child beside its
   * title without its card (#384, `CHILD_QUESTION`, bb 0.52 thread-detail
   * `mY`), where a card of the same child in a parent's panel showed the
   * same prompt to be the tool's running label (`noteChildToolPrompt`):
   * the child's row in the child threads card's list, by its id
   * (`CHILD_QUESTION_ROW`), and the folded card's toggle, which shows no
   * id, by the one row of the list in the card's body (kept on the page,
   * hidden, once the card was unfolded) with the same title and prompt
   * (`toggleChild`). `null` for any other prompt: bb shows no mark of the
   * tool there.
   */
  private childToolName(element: Element, english: string): string | null {
    if (!english.startsWith(RUNNING_TOOL) || this.confirmedToolPrompts.size === 0 || !dom.matches(element, CHILD_QUESTION)) return null;
    const tool = english.slice(RUNNING_TOOL.length);
    if (tool.trim().length === 0) return null;
    const row = dom.closest(element, CHILD_QUESTION_ROW);
    const child = row !== null ? dom.attribute(row, "data-child-question-row") : this.toggleChild(element, english);
    return child !== null && this.confirmedToolPrompts.get(child)?.has(english) === true ? tool : null;
  }

  /**
   * The child whose prompt `prompt`, `english` as bb wrote it, the folded
   * child threads card's toggle shows (#384, `CHILD_THREADS_TOGGLE`): the
   * one waiting child's row in the card's body (`aria-controls`) with the
   * same title (ThreadTitle's `title`) and the same prompt. `null` where
   * the body shows no list, or two rows read so: bb orders the toggle's
   * prompt by its own time, not by the list's order.
   */
  private toggleChild(prompt: Element, english: string): string | null {
    const toggle = dom.closest(prompt, CHILD_THREADS_TOGGLE);
    const title = dom.maybe.attribute(dom.maybe.querySelector(dom.parent(prompt), THREAD_TITLE), "title") ?? null;
    const controls = dom.maybe.attribute(toggle, "aria-controls") ?? null;
    if (title === null || controls === null) return null;
    const body = dom.getElementById(dom.ownerDocument(prompt), controls);
    if (body === null) return null;
    let found: string | null = null;
    for (const row of dom.querySelectorAll(body, CHILD_QUESTION_ROW)) {
      const question = dom.querySelector(row, CHILD_QUESTION);
      if (question === null || dom.maybe.attribute(dom.maybe.querySelector(dom.parent(question), THREAD_TITLE), "title") !== title) continue;
      if (this.englishTextOf(question, true, NAME_TEXT_LENGTH) !== english) continue;
      if (found !== null) return null;
      found = dom.attribute(row, "data-child-question-row");
    }
    return found;
  }

  /**
   * When `node` changed in the child threads card (#384, its toggle or its
   * body) while a child's tool prompt is noted (`confirmedToolPrompts`):
   * the toggle's prompt is read again, as the child it shows may have
   * changed under the same words (another title, the list's rows).
   */
  private queueChildToggle(node: Node): void {
    if (this.confirmedToolPrompts.size === 0) return;
    const element = dom.elementOf(node);
    const card = element === null ? null : dom.closest(element, `${CHILD_THREADS_TOGGLE}, #${CHILD_THREADS_BODY}`);
    if (card === null) return;
    const toggle = dom.matches(card, CHILD_THREADS_TOGGLE) ? card : dom.documentQuerySelector(dom.ownerDocument(card), CHILD_THREADS_TOGGLE);
    const prompt = dom.maybe.querySelector(toggle, CHILD_QUESTION) ?? null;
    if (prompt !== null && prompt !== element) this.queue.add(prompt);
  }

  /**
   * The tool's name in `english` where it is exactly "Running <tool>" for
   * the tool the ask of the approval card `card` names (`askedTool`): bb's
   * title of the card, however an entry reads it. `null` otherwise.
   */
  private askedToolLabel(card: Element, english: string): string | null {
    if (!english.startsWith(RUNNING_TOOL)) return null;
    const tool = this.askedTool(card);
    return tool !== null && english === `${RUNNING_TOOL}${tool}` ? tool : null;
  }

  /**
   * The tool the ask of the approval card `card` names (bb 0.52 `YJ`, a tool
   * call's card): the "Tool: " line after the provider's headline, else the
   * headline's place, which shows the tool itself; our translations read
   * as bb's English. Read once a pass; `null` for a card without an ask.
   */
  private askedTool(card: Element): string | null {
    let tool = this.askedTools.get(card);
    if (tool !== undefined) return tool;
    tool = null;
    const ask = dom.querySelector(card, APPROVAL_TOOL_SELECTOR);
    const line = dom.maybe.querySelector(ask, ASK_TOOL_LINE) ?? null;
    if (line !== null) {
      const text = this.englishTextOf(line, true, NAME_TEXT_LENGTH);
      tool = text.startsWith(ASK_TOOL_LEAD) ? text.slice(ASK_TOOL_LEAD.length) : null;
    } else {
      const headline = dom.maybe.querySelector(ask, ASK_HEADLINE) ?? null;
      tool = headline === null ? null : this.englishTextOf(headline, true, NAME_TEXT_LENGTH);
    }
    if (tool !== null && tool.trim().length === 0) tool = null;
    this.askedTools.set(card, tool);
    return tool;
  }

  /**
   * Whether a text in `element`, `english` as bb wrote it, is what an agent
   * or its provider wrote, outside the cards it waits on (agent-words.ts):
   * in a question's row of the timeline the question and the answer, in
   * the timeline's other rows of the agent's work the piece after bb's lead
   * (a command, a tool, a path), and the prompt beside a child thread's
   * card in its parent, but bb's own words for a card without one; beside
   * a plugin's request for an agent's question, the request's title, but
   * the plugin's "<n> questions" (`questionShellByBb`, #359). Read exactly
   * as written.
   */
  private agentWords(element: Element, english: string): boolean {
    // Any text's parent, and its parent below: either may be a form (`dom`).
    if (dom.matches(element, CHILD_QUESTION)) return !isBbChildPromptOfAnyKind(english) && this.childToolName(element, english) === null;
    if (dom.matches(element, CHILD_PROMPT_SELECTOR)) {
      const card = childCard(element);
      const kind = card === null ? null : childCardKind(card);
      // A tool call's card without a reason: the tool's running label,
      // built from the tool the card asks for (#379), and so the same
      // prompt beside the child's title without its card (#384); any
      // other card (a question, a plugin's request) shows it is not.
      const label = card !== null && kind === "tool" && this.askedToolLabel(card, english) !== null;
      if (card !== null && english.startsWith(RUNNING_TOOL)) this.noteChildToolPrompt(element, english, label);
      if (label) return false;
      // Beside a plugin's request for an agent's question bb writes the
      // request's title (`Fm`), as its shell does (#359).
      if (dom.maybe.matches(card, QUESTION_SHELL_SELECTOR) === true) return !this.questionShellByBb(card);
      if (card === null || kind === null) return false;
      // A question that reads like bb's prompt ("User answer requested")
      // is the agent's where the card asks it: its `legend` holds each
      // question as written.
      if (kind === "question" && [...dom.querySelectorAll(card, QUESTION_LEGEND)].some((legend) => dom.textContent(legend) === english)) {
        return true;
      }
      return !isBbChildPrompt(english, kind);
    }
    const row = dom.parent(element);
    if (row === null) return false;
    // A timeline row of one piece has no lead (#358): a reasoning row's
    // heading and the ongoing indicator's are the agent's, but bb's own few
    // words there.
    const heading = headingPlace(row, element);
    if (heading !== null) return isReasoningHeading(english, heading);
    if (!dom.matches(row, TIMELINE_TITLE_SELECTOR)) return false;
    const pieces = rowPieces(row);
    const index = pieces.indexOf(element);
    if (index < 1 || dom.matches(pieces[0]!, ROW_LINK)) return false;
    if (dom.matches(element, ROW_FILE_PIECE)) return true;
    // After a lead built from a tool's name, the piece is the provider's
    // title, told from bb's decorations by its markup: also one that reads
    // like bb's duration ("3s", #358).
    if (index === 1 && !dom.matches(element, ROW_DECORATION) && isValueToolLead(this.pieceEnglish(pieces[0]!))) return true;
    return isAgentRowPiece(
      pieces.map((piece) => (piece === element ? english : this.pieceEnglish(piece))),
      index,
    );
  }

  /**
   * The start of a timeline row's piece as bb wrote it (our translations
   * read as their originals): its text up to `ROW_PIECE_TEXT` characters
   * and the text node that crosses that length.
   */
  private pieceEnglish(piece: Element): string {
    let text = "";
    const walker = bbTextWalker(piece);
    for (let current = walker.nextNode(); current !== null && text.length <= ROW_PIECE_TEXT; current = walker.nextNode()) {
      text += this.englishOf(current as Text);
    }
    return text;
  }

  /**
   * When `element` is a child thread's card that a parent shows in line, or
   * the box around it, that bb added after the prompt beside it (or in
   * place of another card): the prompt is read again, as the card makes it
   * the agent's or bb's. A translation of ours goes back, bb's own prompt
   * kept English beside the card before is translated.
   */
  private rereadChildPrompt(element: Element): void {
    // Any walk's root, as the prototypes have it: it may be a form (`dom`).
    const card = dom.matches(element, INLINE_CARD) ? element : dom.querySelector(element, CHILD_CARD_IN_BOX);
    // bb's card sits in a box of the panel; a plugin's request in bb's
    // wrapper inside the box (#359).
    let box = dom.maybe.parent(card) ?? null;
    if (box !== null && dom.matches(box, PLUGIN_REQUEST)) box = dom.parent(box);
    const prompt = dom.maybe.querySelector(dom.maybe.parent(box), CHILD_PROMPT_IN_PANEL);
    if (prompt == null || !dom.matches(prompt, CHILD_PROMPT_SELECTOR)) return;
    for (const child of dom.childNodes(prompt)) {
      if (dom.nodeType(child) === Node.TEXT_NODE) this.translateTextNode(child as Text);
    }
  }

  /**
   * When `element` is a plugin's question form, or holds one, that bb added
   * inside the shell of its request after the shell's header
   * (`QUESTION_SHELL_SELECTOR`, #359: the form is the plugin's bundle, which
   * comes after its shell): the request's title is read again, as the
   * form's tabs tell whether "<n> questions" is the plugin's own
   * (`questionShellByBb`): the section's and the toggle's `aria-label`, the
   * title in the header and the prompt beside the request in a parent's
   * panel of its child.
   */
  private rereadQuestionShell(element: Element): void {
    // Only inside a shell that was there before: a shell bb adds with its
    // form is read whole anyway. Any walk's root, as the prototypes have
    // it: it may be a form (`dom`).
    const above = dom.parent(element);
    const shell = above === null ? null : dom.closest(above, INTERACTION_SHELL);
    if (shell === null || !dom.matches(shell, QUESTION_SHELL_SELECTOR)) return;
    if (!dom.matches(element, QUESTION_FORM) && dom.querySelector(element, QUESTION_FORM) === null) return;
    this.translateAttributes(shell);
    const toggle = dom.querySelector(shell, QUESTION_SHELL_TOGGLE);
    if (toggle !== null) {
      for (const holder of [toggle, ...dom.querySelectorAll(toggle, "[title]")]) this.translateAttributes(holder);
      const walker = dom.createTreeWalker(dom.ownerDocument(toggle), toggle, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text !== null; text = walker.nextNode()) this.translateTextNode(text as Text);
    }
    if (dom.matches(shell, INLINE_CARD)) this.rereadChildPrompt(shell);
  }

  /**
   * Gives back the translations of ours in the pieces of the timeline row
   * around `node` that turn out to be an agent's words, now that `node`
   * (its lead, its answer) tells the row's kind. Where bb changed the
   * row's lead since it was read (#249: "Ran" turned into "Status", as
   * when React reuses a row's nodes for another row), the pieces that stop
   * being an agent's words are read as on a first render too, each looking
   * for its row ("Waiting for approval" + "to run" + a command), so is
   * the row's `title`, and the row's element is touched, so that a row word
   * waiting there looks again.
   */
  private releaseAgentPieces(node: Text): void {
    // Asked of every text: its parent and theirs may be forms (`dom`).
    const parent = dom.parent(node);
    const row = parent === null ? null : dom.parent(parent);
    if (row === null || !dom.matches(row, TIMELINE_TITLE_SELECTOR)) return;
    const pieces = rowPieces(row);
    let changed = false;
    if (pieces[0] === parent) {
      const lead = this.pieceEnglish(parent);
      const before = this.rowLeads.get(row);
      if (before !== lead) this.rowLeads.set(row, lead);
      changed = before !== undefined && before !== lead;
    }
    let again: Text[] | null = null;
    for (const piece of pieces.slice(1)) {
      const walker = bbTextWalker(piece);
      for (let current = walker.nextNode(); current !== null; current = walker.nextNode()) {
        const text = current as Text;
        if (text === node) continue;
        if (this.writtenText.get(text) !== text.data) {
          if (changed) (again ??= []).push(text);
          continue;
        }
        if (this.agentWords(piece, this.englishOf(text))) this.giveBack(text);
      }
    }
    if (!changed) return;
    // In document order, as a first render reads them; a piece an earlier
    // one's row took is that row's by then. The row's `title` holds the
    // pieces whole: kept as written while they hold an agent's words
    // (`keptHint`), it is read again too.
    if (again !== null) for (const text of again) this.translateTextNode(text);
    this.translateAttributes(row);
    this.touch(row, false);
  }

  /**
   * Whether a text in `element` is a detail line of the approval card
   * (approval-card.ts), outside a protected area.
   */
  private approvalLine(element: Element): boolean {
    // Any text's parent: it may be a form (`dom`).
    return dom.matches(element, APPROVAL_DETAIL_SELECTOR) && dom.closest(element, PROTECTED_SELECTOR) === null;
  }

  /**
   * The name a person or an agent gave that the hint `attribute` of
   * `element` (`english` as bb wrote it) holds among bb's words: the name
   * of the sidebar group whose header holds the element, of the machine
   * whose row in Settings → Machines holds it (its link and menu button),
   * or whose row of the concurrency limit holds it (its field's
   * `aria-label` "<name> thread limit"); the title of the thread whose
   * sidebar row's toggle it is ("Collapse <title> threads", #154); the
   * short label of the question whose answer field it is ("<short label>
   * answer"); the name of a person's project whose display under the
   * composer holds it as its `title` ("Project: <name>") or whose button on
   * the new thread screen as its `aria-label` (`projectHintName`, #279),
   * the name a row of the composer's mention menu shows, which its `title`
   * holds after bb's words (`mentionHintName`, #291, #295); the
   * description of the background task whose card's row, toggle, Stop
   * button or details hold it ("Stop background command: <description>",
   * `backgroundTaskName`, #353); the title of the thread that sent a
   * message, in the thread's outline ("Thread: <title>", #353); the name of
   * the workflow whose card above the composer holds it ("Workflow:
   * <name>", "Collapse workflow <name>", `workflowName`, #359).
   * `null` elsewhere, and where the name is bb's own ("Unknown machine",
   * "Question 2" on the second question, "No project", Personal).
   */
  private hintName(element: Element, attribute: string, english: string): string | null {
    const place = personNamedGroup(element) ?? machineRowName(element, attribute);
    if (place !== null) return this.namedByBb(place.label) ? null : place.name;
    const project = this.projectHintName(element, attribute) ?? this.mentionHintName(element, attribute, english);
    if (project !== null) return project;
    const title = threadToggleTitle(element);
    if (title !== null) return title;
    const task = attribute === "aria-label" ? this.backgroundTaskName(element) : null;
    if (task !== null) return task;
    const workflow = attribute === "aria-label" ? this.workflowName(element) : null;
    if (workflow !== null) return workflow;
    if (attribute === "title" && dom.matches(element, OUTLINE_SENDER)) {
      const sender = this.englishTextOf(dom.querySelector(element, ":scope > span:last-child")!, true, NAME_TEXT_LENGTH);
      return sender.trim().length === 0 ? null : sender;
    }
    if (attribute !== "aria-label" || !english.endsWith(ANSWER_SUFFIX) || !dom.matches(element, ANSWER_FIELD)) return null;
    const label = english.slice(0, -ANSWER_SUFFIX.length);
    return label.trim().length === 0 || this.questionLabelByBb(element, label, questionPosition(element)) ? null : label;
  }

  /**
   * The name of a person's project that `element`'s hint `attribute` holds
   * after bb's "Project: ", exactly as bb wrote it: the `title` of the
   * project's display under a thread's composer or in an automation's
   * prompt (`PROJECT_DISPLAY_NAME_SELECTOR`), the `aria-label` of the
   * project button on the new thread screen (`PROJECT_CONTROL_NAME_SELECTOR`).
   * Read from the value the element shows, so bb's own choices there ("No
   * project", "Agent chooses", "Loading projects…") and Personal elsewhere
   * keep their entries: `null` for them and any other element and hint.
   */
  private projectHintName(element: Element, attribute: string): string | null {
    const selector =
      attribute === "title" && dom.matches(element, PROJECT_DISPLAY)
        ? PROJECT_DISPLAY_NAME_SELECTOR
        : attribute === "aria-label" && dom.matches(element, PROJECT_CONTROL)
          ? PROJECT_CONTROL_NAME_SELECTOR
          : null;
    if (selector === null) return null;
    const value = dom.querySelector(element, PROJECT_VALUE);
    if (value === null || !dom.matches(value, selector) || this.namedByBb(value)) return null;
    const name = this.englishTextOf(value, true, NAME_TEXT_LENGTH);
    return name.trim().length === 0 ? null : name;
  }

  /**
   * Whether the project button `control` outside the new thread screen
   * (bb 0.52 Settings → Archived threads' filter, #282) shows bb's own
   * choice after its Folder icon: Personal or "All projects", not a
   * person's project of the same name. bb keeps the filter's selection in
   * React state only; its markup tells it while the button's menu is open
   * or closing (cmdk, named by the open button's `aria-controls`; on a
   * phone the drawer `PROJECT_DRAWER`, which stays): the item with
   * `aria-current`, its `data-value` a project's id ("proj_personal" for
   * Personal) or "all". The selection is remembered for the button
   * (`PROJECT_FILTERS`), also when the project is renamed: bb changes it
   * only through the menu (or, when the selected project is deleted, bb
   * shows the list's first one: read from the next menu without a
   * selection or a search). A menu gone before it showed the pick leaves
   * the label shown to tell, when only bb's choice or only a person's
   * project goes by it in the menu.
   * Without either the label shown is a person's project's name, kept as
   * written (a person's name read as bb's word is worse than bb's Personal
   * left in English), but "All projects", where the filter starts and a
   * project of that name gets only through the menu.
   */
  private projectFilterByBb(control: Element): boolean {
    const value = dom.querySelector(control, PROJECT_VALUE);
    if (value === null) return false;
    const label = this.englishTextOf(value, true, NAME_TEXT_LENGTH);
    const choiceByBb = (id: string) => id === PERSONAL_PROJECT || !id.startsWith("proj_");
    const seen = PROJECT_FILTERS.get(control);
    const open = dom.attribute(control, "aria-expanded") === "true";
    // Radix names the menu only while it is open; the menu that closes
    // plays its animation with the new selection, after the button lost
    // its `aria-controls`.
    const menuId = dom.attribute(control, "aria-controls") || seen?.menuId || null;
    let menu: Element | null = menuId === null ? null : dom.getElementById(dom.ownerDocument(control), menuId);
    // A phone's drawer, when it is the only one of a project button.
    if (menu === null) {
      const drawers = dom.documentQuerySelectorAll(dom.ownerDocument(control), PROJECT_DRAWER);
      if (drawers.length === 1) menu = drawers[0]!;
    }
    if (menu !== null) {
      const items = new Map<string, string[]>();
      for (const item of dom.querySelectorAll(menu, PROJECT_MENU_ITEM)) {
        const name = this.englishTextOf(item, true, NAME_TEXT_LENGTH);
        const values = items.get(name);
        if (values === undefined) items.set(name, [dom.attribute(item, "data-value")!]);
        else values.push(dom.attribute(item, "data-value")!);
      }
      // No item selected: searched away (the selection stays), or the
      // selected project is gone, and bb shows the list's first project.
      let current = dom.maybe.attribute(dom.querySelector(menu, PROJECT_MENU_CURRENT), "data-value") ?? null;
      if (current === null) {
        const query = dom.querySelector<HTMLInputElement>(menu, PROJECT_MENU_SEARCH)?.value ?? "";
        current = query.length > 0 ? (seen?.selected ?? null) : (dom.maybe.attribute(dom.querySelector(menu, PROJECT_MENU_PROJECT), "data-value") ?? null);
      }
      PROJECT_FILTERS.set(control, { menuId, open, selected: current, items });
    } else if (seen !== undefined && seen.open && !open) {
      // The menu went in the same go as it closed, before it showed what
      // the person picked: the label shown tells, if only bb's choice or
      // only a person's project goes by it in the menu; otherwise nothing
      // is known.
      const values = seen.items.get(label) ?? [];
      const known = values.length > 0 && (values.every(choiceByBb) || !values.some(choiceByBb));
      PROJECT_FILTERS.set(control, { ...seen, open: false, selected: known ? values[0]! : null });
    }
    const selected = PROJECT_FILTERS.get(control)?.selected ?? null;
    return selected !== null ? choiceByBb(selected) : label === ALL_PROJECTS;
  }

  /**
   * Queues the row of the composer's mention menu that `node` changed in
   * (its text, a child added or removed): the row's hint is read from what
   * the row shows (`mentionHintName`, `mentionRowHint`), and bb may
   * leave a hint whose English stays the same untouched while the row
   * around it changes (a thread's badge gone, its title now the whole
   * hint). Inside a group of the menu the whole group, its heading and
   * every row: what one row shows (its icon, its hint) or a row added or
   * removed may change whose the group's words are (`mentionGroupProvider`,
   * #312). A group holds at most a few dozen rows; the queue takes each
   * once a flush.
   */
  /**
   * When `element` is the leading icon of a timeline row (#358) that bb
   * added or turned into another: the row's title is read again, its piece
   * and its `title`, as the icon tells what the piece is (a reasoning's
   * heading, a row of an agent's work read by exact entries only, a tool's
   * label). Whether it did.
   */
  private queueIconRow(element: Element): boolean {
    const title = dom.nextElementSibling(element);
    if (title === null || !dom.hasAttribute(element, "data-icon-root") || !dom.hasAttribute(title, "title")) return false;
    if (!dom.matches(title, TIMELINE_TITLE_SELECTOR)) return false;
    this.queue.add(title);
    return true;
  }

  /**
   * bb changed something in a queued message's row (an element replaced or
   * added, an icon in place): the row's wait is read again, as its row's
   * cell and its icon tell a retry's wait from another (`queuedStatus`,
   * #352).
   */
  private queueQueuedWait(element: Element | null): void {
    // bb 0.52.0's row (`Ut`) has one wait (`Pt`).
    // What bb changed, or its parent: either may be a form (`dom`).
    const wait = element === null ? null : dom.maybe.querySelector(dom.closest(element, QUEUED_ROW), QUEUED_WAIT);
    if (wait != null) this.queue.add(wait);
  }

  /**
   * bb replaced or added an element in a wait above the queue or in a
   * system notice (its icon): the wait or the notice is read again, as the
   * icon tells a retry's wait there and a notice's kind (#389, #390).
   */
  private queueQueuedChange(element: Element): void {
    if (dom.matches(element, QUEUED_CHANGES)) this.queue.add(element);
  }

  private queueMentionRow(node: Node): void {
    const element = dom.elementOf(node);
    const row = element === null ? null : (dom.closest(element, MENTION_GROUP) ?? dom.closest(element, MENTION_ROW));
    if (row !== null) this.queue.add(row);
  }


  /**
   * The name that a row of the composer's mention menu shows, which its
   * `title` holds after bb's words (#291, #295): the label after one of
   * bb's icons of a name (`MENTION_NAME_LABEL_SELECTOR`), exactly as bb
   * wrote it, when the hint reads one of the icon's words
   * (`MENTION_HINT_PREFIXES`: Folder's "Project: ", SectionAdd's "Section:
   * ", Paperclip's "Attachment: ") and that label; for a folder's or a
   * file's row "Folder: " or "Thread storage: " and its path, which ends
   * in the label: the whole path is the name then; in a group under bb's
   * heading of that kind ("Projects", "Sections", "Attachments", "Folder",
   * "Thread storage"). `null` for any other element and hint: a plugin's
   * item reads "<provider>: <label>" under the provider's label, also one
   * with one of these icons, and one that trails with a subtitle, which
   * none of bb's kinds has (`mentionRowHint`, #303). Only a provider named
   * "Folder" or "Thread storage" whose item has Folder or File and no
   * subtitle reads as bb's path.
   */
  private mentionHintName(element: Element, attribute: string, english: string): string | null {
    if (attribute !== "title" || !dom.matches(element, MENTION_ROW)) return null;
    const label = dom.querySelector(element, MENTION_ROW_LABEL);
    if (label === null || !dom.matches(label, MENTION_NAME_LABEL_SELECTOR)) return null;
    if (pluginSubtitle(label)) return null;
    const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    if (name.trim().length === 0) return null;
    let heading: string | null | undefined;
    for (const [prefix, group] of MENTION_HINT_PREFIXES[dom.attribute(dom.previousElementSibling(label)!, "data-icon")!] ?? []) {
      if (!english.startsWith(prefix)) continue;
      // The group's heading tells bb's kind from a plugin's provider named
      // like it ("Section: Today" under "Section", not bb's "Sections"); a
      // row without bb's heading above it goes by its icon and hint.
      heading ??= this.mentionGroupHeading(element);
      if (heading !== null && heading !== group) continue;
      const value = english.slice(prefix.length);
      if (value !== name && !(MENTION_PATH_PREFIXES.includes(prefix) && value.endsWith(`/${name}`))) continue;
      // Under bb's heading, a group with one row of no such kind is a
      // plugin's provider named like it ("Folder"): its rows are all the
      // provider's (plugin-frontend `D2` groups by provider).
      const rows = heading === null ? null : dom.closest(element, MENTION_GROUP);
      return rows === null || this.mentionKindGroup(rows, group) ? value : null;
    }
    return null;
  }

  /**
   * Whether every row of `group`, a group of the composer's mention menu
   * under bb's heading `heading` of one of its kinds ("Projects",
   * "Folder", …), reads as a row of that kind (#312): led by one of the
   * kind's icons (`MENTION_HINT_PREFIXES`), with no subtitle, its hint
   * the kind's words and its label (or a path that ends in it). A row of
   * no such kind tells a plugin's provider named like bb's heading, whose
   * rows are all its own. Decided once a pass (`mentionKindGroups`).
   */
  private mentionKindGroup(group: Element, heading: string): boolean {
    const known = this.mentionKindGroups.get(group);
    if (known !== undefined) return known;
    let kind = true;
    for (const row of dom.querySelectorAll(group, MENTION_ROW)) {
      const label = dom.querySelector(row, MENTION_ROW_LABEL);
      const english = this.originalAttribute(row, "title");
      if (label === null || english === null || !dom.matches(label, MENTION_NAME_LABEL_SELECTOR) || pluginSubtitle(label)) {
        kind = false;
        break;
      }
      const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
      const prefixes = MENTION_HINT_PREFIXES[dom.attribute(dom.previousElementSibling(label)!, "data-icon")!] ?? [];
      const reads = prefixes.some(([prefix, of]) => {
        if (of !== heading || !english.startsWith(prefix)) return false;
        const value = english.slice(prefix.length);
        return value === name || (MENTION_PATH_PREFIXES.includes(prefix) && value.endsWith(`/${name}`));
      });
      if (!reads) {
        kind = false;
        break;
      }
    }
    this.mentionKindGroups.set(group, kind);
    return kind;
  }

  /**
   * The translation of `english`, the `title` of a row of the composer's
   * mention menu, where the row's names decide it, or `null` to keep it as
   * bb wrote it: a thread's (`mentionThreadHint`, #295), a command's
   * (`mentionCommandHint`, #313) and a plugin's mention item's
   * (`mentionPluginHint`, #303, #312). `undefined` for any other element
   * and hint, which go the usual way (a row of one of bb's kinds of a name,
   * `mentionHintName`).
   */
  private mentionRowHint(element: Element, attribute: string, english: string): string | null | undefined {
    if (attribute !== "title" || !dom.matches(element, MENTION_ROW)) return undefined;
    const thread = this.mentionThreadHint(element, english);
    if (thread !== undefined) return thread;
    const command = this.mentionCommandHint(element, english);
    return command !== undefined ? command : this.mentionPluginHint(element, english);
  }

  /**
   * The translation of `english`, the `title` of a row of the composer's
   * commands menu (#313), or `null` to keep it as bb wrote it: bb's hint is
   * the command's description, or its name where it has none (composer
   * `gO`). A hint that is the row's name is kept (a command's without a
   * description, also a bare row's of the mention menu's shape). A
   * description, also one that reads as the name, is read
   * the usual way only in bb's group of built-in commands
   * (`BUILT_IN_COMMANDS_HEADING`), as the row's description is there; a
   * skill's, a project's or a person's command's stays as written, but for
   * the user's own entry for it as a whole (#191). `undefined` for any
   * other row.
   */
  private mentionCommandHint(element: Element, english: string): string | null | undefined {
    const label = dom.querySelector(element, MENTION_ROW_LABEL);
    if (label === null || !dom.matches(label, MENTION_LABEL_SELECTOR)) return undefined;
    const details = dom.querySelector(element, MENTION_COMMAND_DETAILS);
    // A row with a description has it as its hint, also one that reads
    // as the command's name; without one the hint is the name.
    if (details !== null && dom.querySelector(details, MENTION_COMMAND_DESCRIPTION) !== null) {
      if (this.mentionGroupHeading(element) === BUILT_IN_COMMANDS_HEADING) return undefined;
      return this.userLabel(element, element, english) ? undefined : null;
    }
    if (details !== null || english === this.englishTextOf(label, true, NAME_TEXT_LENGTH)) return null;
    return undefined;
  }


  /**
   * The translation of `english`, the `title` of a plugin's mention item's
   * row (`mentionProviderItem`), or `null` to keep it as bb wrote it:
   * bb's "<provider>: <item>", the provider's label and its item's. The
   * item's label is kept as written; the provider's is read only where it
   * is bb's built-in plugin's (`mentionProvider`, #312), by its template
   * around the label ("Tasks: {name}"), as the group's heading reads it;
   * a third-party provider's hint stays whole (#303). `undefined` for any
   * other row, for a row of one of bb's kinds shaped like it whose hint
   * reads its kind's words around the label under bb's heading of the
   * kind (`mentionHintName`: a project's "Project: <name>" under
   * "Projects"), and for a hint the user's own entry reads as a whole
   * (#191).
   */
  private mentionPluginHint(element: Element, english: string): string | null | undefined {
    if (!this.mentionProviderItem(element, english) || this.userLabel(element, element, english)) return undefined;
    if (this.mentionProvider(element) === null) return null;
    const label = this.englishTextOf(dom.querySelector(element, MENTION_ROW_LABEL)!, true, NAME_TEXT_LENGTH);
    return this.wholeNameTemplate(english, label).output;
  }

  /**
   * Whether `row`, a row of the composer's mention menu, is a plugin's
   * mention provider's item (#303): shaped as one
   * (`MENTION_PLUGIN_LABEL_SELECTOR`, not a file's before its parent path),
   * its hint (`english`, by default read as bb wrote it) bb's "<provider>:
   * <label>" (composer `Wv`). A command's row in the `/` menu has the same
   * shape and the command's name or description as its hint.
   */
  private mentionPluginRow(row: Element, english = this.originalAttribute(row, "title")): boolean {
    const label = dom.querySelector(row, MENTION_ROW_LABEL);
    if (english === null || label === null || !dom.matches(label, MENTION_PLUGIN_LABEL_SELECTOR)) return false;
    if (dom.maybe.hasAttribute(dom.nextElementSibling(label), "dir") === true) return false;
    const name = this.englishTextOf(label, true, NAME_TEXT_LENGTH);
    return name.trim().length > 0 && english.length > name.length + 2 && english.endsWith(`: ${name}`);
  }

  /**
   * Whether `row` is a plugin's mention provider's item (`mentionPluginRow`)
   * and not a row of one of bb's kinds shaped like it, whose hint reads its
   * kind's words around its label under bb's heading of the kind
   * (`mentionHintName`).
   */
  private mentionProviderItem(row: Element, english = this.originalAttribute(row, "title")): boolean {
    return english !== null && this.mentionPluginRow(row, english) && this.mentionHintName(row, "title", english) === null;
  }

  /**
   * The label of bb's built-in plugin's mention provider whose item `row`
   * is (#312), or `null`: a row of a group that `mentionGroupProvider`
   * reads as that provider's.
   */
  private mentionProvider(row: Element): string | null {
    const group = dom.closest(row, MENTION_GROUP);
    return group === null ? null : this.mentionGroupProvider(group);
  }

  /**
   * The label of bb's built-in plugin's mention provider whose items
   * `group`, a group of the composer's mention menu, holds (#312), or
   * `null`: its heading reads one of `BUILT_IN_MENTION_PROVIDERS` and every
   * row is a plugin's item (`mentionProviderItem`) led by that provider's
   * icon (not a plugin's own image), its hint "<heading>: <label>". bb
   * groups a provider's items by plugin and provider (plugin-frontend
   * `D2`), so one row otherwise tells a third-party provider of the same
   * label: the heading, every hint and every subtitle are its plugin's
   * then. One of the same label whose items all show the same icon reads
   * as bb's: the markup has nothing else of the plugin. Decided once a pass
   * (`mentionGroups`).
   */
  private mentionGroupProvider(group: Element): string | null {
    const known = this.mentionGroups.get(group);
    if (known !== undefined) return known;
    const heading = dom.querySelector(group, MENTION_GROUP_HEADING);
    const label = heading === null ? null : this.englishTextOf(heading, true);
    const icon = label === null ? undefined : BUILT_IN_MENTION_PROVIDERS.get(label);
    let provider: string | null = null;
    if (icon !== undefined) {
      const rows = dom.querySelectorAll(group, MENTION_ROW);
      provider = label;
      for (const row of rows) {
        const english = this.originalAttribute(row, "title");
        const lead = dom.maybe.previousElementSibling(dom.querySelector(row, MENTION_ROW_LABEL)) ?? null;
        if (
          english === null ||
          !english.startsWith(`${label}: `) ||
          lead === null ||
          dom.attribute(lead, "data-icon") !== icon ||
          dom.hasAttribute(lead, "data-plugin-icon-asset") ||
          !this.mentionProviderItem(row, english)
        ) {
          provider = null;
          break;
        }
      }
      if (rows.length === 0) provider = null;
    }
    this.mentionGroups.set(group, provider);
    return provider;
  }


  /**
   * Whether `element`, a slot of the composer's typeahead menus
   * (`MENTION_MENU_SELECTOR`), holds bb's words (`namedByBb`): a group's
   * heading but a third-party provider's label (`mentionHeadingByBb`); a
   * command's description and argument hint in bb's group of built-in
   * commands (#313); bb's Tasks provider's item's subtitle, whose last
   * piece, the status, is read (`mentionTaskSubtitle`, #312). Never a
   * row's label.
   */
  private mentionSlotByBb(element: Element): boolean {
    if (dom.matches(element, MENTION_GROUP_HEADING_SELECTOR)) return this.mentionHeadingByBb(element);
    const row = dom.closest(element, MENTION_ROW);
    if (row === null) return false;
    if (dom.matches(element, MENTION_COMMAND_DETAIL_SELECTOR)) return this.mentionGroupHeading(row) === BUILT_IN_COMMANDS_HEADING;
    if (dom.matches(element, MENTION_PLUGIN_SUBTITLE_SELECTOR)) return this.mentionProvider(row) === TASKS_MENTION_PROVIDER;
    return false;
  }

  /**
   * Whether `heading`, a group's heading in the composer's typeahead menus
   * (`MENTION_GROUP_HEADING_SELECTOR`), is bb's (#312): the heading of one
   * of bb's kinds or of commands (its first row no plugin's item), or a
   * label of bb's built-in plugins' providers whose rows all are that
   * provider's items (`mentionGroupProvider`). A third-party provider's
   * label is its plugin's content.
   */
  private mentionHeadingByBb(heading: Element): boolean {
    const group = dom.closest(heading, MENTION_GROUP);
    const first = dom.maybe.querySelector(group, MENTION_ROW) ?? null;
    if (first === null || !this.mentionProviderItem(first)) return true;
    return this.mentionGroupProvider(group!) !== null;
  }


  /**
   * The translation of `english`, the subtitle of bb's Tasks provider's
   * item in the composer's mention menu (`MENTION_PLUGIN_SUBTITLE_SELECTOR`,
   * #312): the tasks plugin writes "<tracker project> · <status>", the
   * project a name kept as written, the status ("Backlog", "Todo", "In
   * Progress", "Done", "Canceled") its word, read by an entry; `null` (as
   * bb wrote it) where none reads it. `undefined` for any other text, and
   * for a subtitle the user's own entries read as a whole (#191).
   */
  private mentionTaskSubtitle(node: Text, english: string): string | null | undefined {
    const subtitle = node.parentElement;
    if (subtitle === null || dom.localName(subtitle) !== "span" || !dom.matches(subtitle, MENTION_PLUGIN_SUBTITLE_SELECTOR)) return undefined;
    const row = dom.closest(subtitle, MENTION_ROW);
    if (row === null || this.mentionProvider(row) !== TASKS_MENTION_PROVIDER) return undefined;
    if (this.userLabel(node, subtitle, english)) return undefined;
    const at = english.lastIndexOf(MENTION_HINT_SEPARATOR) + MENTION_HINT_SEPARATOR.length;
    if (at < MENTION_HINT_SEPARATOR.length || at === english.length) return null;
    const output = resolveValue(this.dictionary, english.slice(at), null, this.contextAt(node, subtitle)).output;
    return output === null ? null : `${english.slice(0, at)}${output}`;
  }

  /**
   * The heading of the group of the composer's typeahead menus that holds
   * `row`, as bb wrote it (composer `pO`, `gO`: the heading `qv`, then the
   * rows' list), or `null` where the row has no such heading.
   */
  private mentionGroupHeading(row: Element): string | null {
    const label = dom.maybe.querySelector(dom.closest(row, MENTION_GROUP), MENTION_GROUP_HEADING) ?? null;
    return label === null ? null : this.englishTextOf(label, true);
  }

  /**
   * The translation of `english`, the `title` of a thread's row in the
   * composer's mention menu (#295), or `null` to keep it as bb wrote it:
   * bb joins the thread's title, the project the row trails with and the
   * relation its badge shows ("<title> · <project> · <relation>", each but
   * the title optional). The title and the project are names, kept as
   * written; only the relation, read from the badge, is bb's word,
   * translated as the badge is. A hint that does not end in what the row
   * shows is kept whole. `undefined` for any other row, and for a hint
   * with a project or a relation that the user's own entry reads as a
   * whole (#191).
   */
  private mentionThreadHint(element: Element, english: string): string | null | undefined {
    if (dom.querySelector(element, MENTION_THREAD_TITLE) === null) return undefined;
    let rest = english;
    const badge = dom.querySelector(element, MENTION_THREAD_BADGE);
    const project = dom.querySelector(element, MENTION_THREAD_PROJECT);
    // The user's own entry for the whole hint means that label everywhere
    // (#191), a hint with a name too: read the usual way. A hint that is
    // the thread's title alone is never a label.
    if ((badge !== null || project !== null) && this.userLabel(element, element, english)) return undefined;
    // The badge's full word: its only text, or its first span of two.
    const word = badge === null ? null : (dom.firstElementChild(badge) ?? badge);
    const relation = word === null ? null : this.englishTextOf(word, true);
    if (relation !== null) {
      if (relation.length === 0 || !rest.endsWith(`${MENTION_HINT_SEPARATOR}${relation}`)) return null;
      rest = rest.slice(0, -(MENTION_HINT_SEPARATOR.length + relation.length));
    }
    if (project !== null && !rest.endsWith(`${MENTION_HINT_SEPARATOR}${this.englishTextOf(project, true, NAME_TEXT_LENGTH)}`)) {
      return null;
    }
    if (relation === null) return null;
    // Read as the badge's text is, a context entry of its markup included
    // ("parent", `mention-relation`, #302).
    const output = resolveValue(this.dictionary, relation, this.templates, this.contextAt(dom.firstChild(word!) ?? word!, word!)).output;
    return output === null ? null : `${rest}${MENTION_HINT_SEPARATOR}${output}`;
  }

  /** Whether `entry`, the dictionary key a label matched (`Resolution.entry`), is one of the user's own. */
  private userEntry(entry: string | undefined): boolean {
    return entry !== undefined && this.userEntries !== null && Object.prototype.hasOwnProperty.call(this.userEntries, entry);
  }

  /**
   * Whether the label `english` (`self`, a text or the element whose hint it
   * is, in `element`) reads, as a whole, as one of the user's own entries
   * there: its key, or its key without a trailing mark, the way any label
   * is looked up. The context entries come first as for any label; the
   * user's keys have none (`contextFor`).
   */
  private userLabel(self: Node, element: Element | null, english: string): boolean {
    if (this.userEntries === null) return false;
    const key = normalizeKey(english);
    const base = TRAILING_PUNCTUATION.exec(key)?.[1];
    const has = (candidate: string | undefined) =>
      candidate !== undefined && Object.prototype.hasOwnProperty.call(this.userEntries, candidate);
    if (!has(key) && !has(base)) return false;
    return this.userEntry(resolveValue(this.dictionary, english, null, this.contextAt(self, element)).entry);
  }

  /**
   * `english`, a hint that holds `name` as a word, translated by a template
   * that puts the name back whole, exactly as bb wrote it, or not at all
   * (`output` null). The name is read as one value: where it stands as a
   * word, `NAME_STAND_IN` takes its place, which only a `{name}` (or
   * `{label}`) value can take in, so a template that reads part of the
   * name as its own words does not match ("Open workspace in QA thread
   * limit" of a machine "Open workspace in QA" is "{name} thread limit",
   * not "Open workspace in {name}"). A name that is also one of the hint's
   * own words stands there more than once ("Collapse threads threads" of a
   * thread titled "threads"): every place at once and each place alone are
   * tried, and the reading whose template has the most words of its own
   * wins, the first of equals, as the most specific template wins anywhere
   * (patterns.ts): "Collapse {name} section" reads "Collapse section
   * section" of a section named "section", not "Collapse {name}" with the
   * name and bb's word as one name (#273). A name on several lines
   * is no template's `{name}` (patterns.ts), so none puts it back: the
   * stand-in would hide its line break. A hint that does not hold the name
   * as bb wrote it is matched as it reads.
   */
  private wholeNameTemplate(english: string, name: string): Resolution {
    if (LINE_BREAK.test(name)) return { key: normalizeKey(english), output: null };
    let first: Resolution | null = null;
    let best: { readonly found: Resolution; readonly words: number } | null = null;
    if (!english.includes(NAME_STAND_IN)) {
      for (const standIn of wordReadings(english, name, NAME_STAND_IN)) {
        const found = resolveValue(NO_ENTRIES, standIn, this.templates, null);
        if (found.output !== null && found.output.includes(NAME_STAND_IN)) {
          const words = templateWords(found.template);
          if (best === null || words > best.words) best = { found, words };
        }
        first ??= found;
      }
    }
    if (best !== null) return { ...best.found, output: best.found.output!.split(NAME_STAND_IN).join(name) };
    if (first !== null) return { ...first, output: null };
    const found = resolveValue(NO_ENTRIES, english, this.templates, null);
    return found.output !== null && found.output.includes(name) ? found : { ...found, output: null };
  }

  /**
   * The translation of `english`, the `title` or `aria-label` of a usage
   * window's button in the sidebar's usage panel (`USAGE_PANEL_WINDOW_SELECTOR`),
   * or `null` to keep it whole as bb wrote it: translated only by the
   * panel's frame with every part bb's (usage-panel.ts), never by a
   * template for one part, which would read a model's name as a label or
   * leave the reset English (#193). `undefined` for any other hint.
   */
  private usageHint(element: Element, attribute: string, english: string): string | null | undefined {
    if (!this.inUsageWindow(element, attribute)) {
      this.usageHinted.get(element)?.delete(attribute);
      return undefined;
    }
    // bb writes both hints from the same parts: each is read with the
    // other, as bb wrote it (`parseUsageHints`).
    const other = this.englishAttribute(element, attribute === "title" ? "aria-label" : "title");
    const output = this.usagePanel === null ? null : this.usagePanel.hint(attribute as UsageHint, english, other);
    if (output !== undefined) {
      let hinted = this.usageHinted.get(element);
      if (hinted === undefined) {
        hinted = new Set();
        this.usageHinted.set(element, hinted);
      }
      hinted.add(attribute);
    }
    return output;
  }

  /** Whether `attribute` of `element` is a hint of a usage window's button in the sidebar's usage panel. */
  private inUsageWindow(element: Element, attribute: string): boolean {
    return (attribute === "title" || attribute === "aria-label") && dom.matches(element, USAGE_PANEL_WINDOW_SELECTOR);
  }

  /**
   * The translation of `node`, a text of a usage window's button that bb
   * shortens (its short name, `USAGE_WINDOW_NAME_SELECTOR`, or the time
   * left, `USAGE_WINDOW_LEFT_SELECTOR`), by the panel's own entries for
   * that span; `null` for any other text, or one they do not give.
   */
  private usageText(node: Text, english: string): string | null {
    const parent = node.parentElement;
    if (this.usagePanel === null || parent === null) return null;
    if (dom.matches(parent, USAGE_WINDOW_LEFT_SELECTOR)) return this.usagePanel.text("left", english, null);
    if (!dom.matches(parent, USAGE_WINDOW_NAME_SELECTOR)) return null;
    // A short name is bb's only where bb shortened the window's name its
    // button's hints hold: a provider's own "1d usage" is a name.
    const button = dom.closest(parent, USAGE_PANEL_WINDOW_SELECTOR);
    const title = button === null ? null : this.englishAttribute(button, "title");
    const ariaLabel = button === null ? null : this.englishAttribute(button, "aria-label");
    const window = title === null || ariaLabel === null ? null : (splitUsageHints(title, ariaLabel)?.window ?? null);
    return this.usagePanel.text("name", english, window);
  }

  /**
   * The short form of `node`'s time (`english`) in the column "Updated" of
   * the GitHub plugin's list (`GITHUB_LIST_TIME_SELECTOR`); `null` for any
   * other text, and for a time the language has no short form of.
   */
  private listTime(node: Text, english: string): string | null {
    if (this.githubListTime === null) return null;
    const short = this.githubListTime(english);
    if (short === null) {
      this.listTimeTexts.delete(node);
      return null;
    }
    this.listTimeTexts.add(node);
    const parent = node.parentElement;
    return parent !== null && dom.matches(parent, GITHUB_LIST_TIME_SELECTOR) ? short : null;
  }

  /**
   * The translation of `english`, the `title` of a timeline row
   * (`TIMELINE_TITLE_SELECTOR`), when it ends in bb's status: a work
   * summary's hint with the status of its steps after it, "Ran 2 commands
   * (1 error)", "Explored 2 files, 1 search (2 errors, 1 interrupted)"
   * (#264), or a single row's hint with its own status, "Image generation
   * failed (error)", "Read file (3s, interrupted)" (#271; summary-status.ts).
   * The summary is translated as a label of its own (an exact key, a
   * template), the status as the row shows it: a summary's counts by the
   * count templates or the lone `{list}`, a single row's word by its context
   * entry (`markup: timeline-row-status`), bb's duration before it as bb
   * wrote it (`joinRowStatus`); the two are joined as bb joins them
   * (`joinSummaryStatus`). Where either stays English, so does the whole
   * hint (`output` `null`), also where only a template with a name or a
   * label reads the summary ("Ran {name}" would take "2 commands, explored
   * 1 file" for a name). `known` says whether an entry knows the summary,
   * the label that goes missing otherwise. `null` for any other hint, and
   * for a hint whose row shows no such status as its last element, reading
   * the same (`SUMMARY_STATUS_SELECTOR`; a single row's word as the
   * decoration's last span, `TIMELINE_ROW_STATUS_SELECTOR`, bb's duration
   * span alone before it): an agent's title "Build (1 error)" stays the
   * agent's. A single row's hint is read only around one of bb's labels
   * (`SINGLE_ROW_LABELS`), not after a system row's message
   * (`SYSTEM_ROW_STATUS`); otherwise it stays whole as written (`output`
   * `null`, `known`): a command's description "Build (3s, error)" or "Ran
   * (3s, error)" is the agent's.
   */
  private summaryStatusHint(
    element: Element,
    attribute: string,
    english: string,
  ): { readonly output: string | null; readonly summary: string; readonly known: boolean } | null {
    if (attribute !== "title" || !dom.matches(element, TIMELINE_TITLE_SELECTOR)) return null;
    const split = splitSummaryStatus(english);
    if (split === null) return null;
    // bb's status is a decoration of its own, the row's last element after
    // its pieces, that reads the same: an agent's one-piece title "Build (1
    // error)" has none and is no summary.
    const decoration = dom.lastElementChild(element);
    if (decoration === null || decoration === dom.firstElementChild(element)) return null;
    const word = split.single ? this.rowStatusWord(decoration, split.status, split.duration) : null;
    if (split.single ? word === null : !dom.matches(decoration, SUMMARY_STATUS_SELECTOR) || this.pieceEnglish(decoration) !== split.status) {
      return null;
    }
    // A single row's hint is bb's only around one of bb's labels: a
    // command's description (`Hf`) or a system row's message (`Ap`, its
    // error in the destructive colour) is the agent's or the provider's,
    // even where it reads like a key ("Build (3s, error)") or a template
    // ("Ran {name}" of "Ran (3s, error)"): the whole hint stays as written,
    // and it is no missing string.
    if (word !== null && (!SINGLE_ROW_LABELS.has(split.summary) || dom.matches(word, SYSTEM_ROW_STATUS))) {
      return { output: null, summary: split.summary, known: true };
    }
    const summary = resolveValue(this.dictionary, split.summary, this.templates, this.contextAt(element, element));
    // A single row's word reads as the row shows it, by its context entry.
    const status = resolveValue(
      this.dictionary,
      split.status,
      this.templates,
      word === null ? null : this.contextAt(dom.firstChild(word) ?? word, word),
    );
    const text = (resolution: Resolution) =>
      resolution.via === undefined || resolution.hit === undefined || resolution.hit.length === 0 ? null : resolution.hit;
    // bb's summary holds counts, never a name: a template that would pass
    // the rest through as one ("Ran {name}" of "Ran 2 commands, explored 1
    // file", #263) leaves it English, and the hint with it.
    const summaryText = summary.template !== undefined && /\{(?:name|label)\d*\}/.test(summary.template) ? null : text(summary);
    const statusWord = text(status);
    const statusText = statusWord === null ? null : split.single ? joinRowStatus(split.duration, statusWord) : statusWord;
    return {
      output: summaryText === null || statusText === null ? null : joinSummaryStatus(summaryText, statusText),
      summary: split.summary,
      known: summary.via !== undefined,
    };
  }

  /**
   * The translation of `english`, the `aria-label` of the child threads
   * card's toggle (`CHILD_THREADS_TOGGLE`), while a child waits for an
   * answer: bb's count and "needs input:", then the child's title and its
   * question as one text ("3 active child threads, needs input: Fix the
   * login: Run the migration?"). The two are the agent's and a person's
   * words, at any length and on any number of lines: they stand in the
   * hint as written, `NAME_STAND_IN` in their place while the language's
   * template ("{n} active child threads, needs input: {name}") reads bb's
   * words, or the hint stays English (`null`). `undefined` for any other
   * hint, the toggle's count alone included ("3 active child threads", a
   * template like any label's).
   */
  private childThreadsHint(element: Element, attribute: string, english: string): string | null | undefined {
    if (attribute !== "aria-label" || !dom.matches(element, CHILD_THREADS_TOGGLE)) return undefined;
    const found = CHILD_THREADS_WAITING.exec(english);
    if (found === null) return undefined;
    const resolution = resolveValue(NO_ENTRIES, `${found[1]!}${NAME_STAND_IN}`, this.templates, null);
    const parts = resolution.output?.split(NAME_STAND_IN);
    return parts === undefined || parts.length !== 2 ? null : `${parts[0]!}${found[2]!}${parts[1]!}`;
  }

  /**
   * The span of bb's status word `word` ("error", "interrupted") in
   * `decoration`, the last element of a single timeline row (bb 0.52
   * thread-detail `yL`, case `status`): its last span
   * (`TIMELINE_ROW_STATUS_SELECTOR`), reading `word`, with the span of
   * `duration` alone before it, or nothing where bb wrote no duration.
   * `null` where the decoration reads otherwise.
   */
  private rowStatusWord(decoration: Element, word: string, duration: string | null): Element | null {
    const status = dom.lastElementChild(decoration);
    if (status === null || !dom.matches(status, TIMELINE_ROW_STATUS_SELECTOR) || this.pieceEnglish(status) !== word) return null;
    const before = dom.previousElementSibling(status);
    if (duration === null) return before === null ? status : null;
    return before !== null &&
      dom.previousElementSibling(before) === null &&
      dom.matches(before, ROW_DURATION) &&
      this.pieceEnglish(before) === duration
      ? status
      : null;
  }

  /**
   * Whether the hint `attribute` of `element`, `english` as bb wrote it, is
   * not bb's label while the element shows bb's labels too: a machine's
   * name (the `aria-label` of a machine's option in the picker, and of a
   * machine's checkbox in the dialog that installs bb's CLI skills, where
   * it is the name beside the checkbox), an account's name (the
   * `aria-label` of an account in the usage panel, which holds the
   * provider's and the account's names and no word of bb's), a provider's
   * name (the `aria-label` of a provider's tab in the usage panel,
   * `USAGE_PROVIDER_TAB_SELECTOR`, and its `title` where it is that name;
   * bb's warning in the `title` is translated around the name, `namePlace`),
   * a question
   * as the agent wrote it (the `title` of a question's tab, and of its row
   * in the timeline, which reads the row's pieces whole: "Waiting for
   * answer <question>"), a thread's title (the `title` of a timeline row
   * that links to a thread: "<thread> assigned to <parent>"), a file's
   * path (the `title` of a file search's row of a path or a recent file,
   * which shows bb's "open" too, and of bb's path component in a diff's
   * header, also on the button that shows bb's "Open file"), a commit or a
   * CSV file's cell around which bb writes the `title` (`commitOrCell`), or the
   * provider's reason for an approval (the `title` of the card's title;
   * "Click to collapse" on the unfolded title is bb's), or an attachment's
   * name in the Tasks app (the `title` of a comment's image button, the
   * `aria-label` of the app's image viewer, #440).
   */
  private keptHint(element: Element, attribute: string, english: string): boolean {
    // Any element with a hint: it may be a form (`dom`).
    if (attribute === "aria-label") {
      return (
        (dom.matches(element, QUESTION_SHELL_SELECTOR) && !this.questionShellByBb(element)) ||
        // The Tasks app's image viewer, named by the file (#440).
        this.taskViewer(element) ||
        this.workflowTabHint(element, english) ||
        dom.matches(element, MACHINE_NAME_LABEL_SELECTOR) ||
        dom.matches(element, USAGE_PANEL_ACCOUNT_SELECTOR) ||
        dom.matches(element, USAGE_PROVIDER_TAB_SELECTOR) ||
        this.machineCheckbox(element, english) ||
        this.usageItemHint(element, english)
      );
    }
    if (attribute !== "title") return false;
    // A provider's tab: its `title` is the provider's name, or bb's warning
    // around it, which the place `usage-tab` reads (`namePlace`, #273).
    if (dom.matches(element, USAGE_PROVIDER_TAB_SELECTOR)) return english === this.originalAttribute(element, "aria-label");
    if (dom.matches(element, AGENT_TITLE_SELECTOR)) return true;
    if (dom.matches(element, CHILD_QUESTION)) return !isBbChildPromptOfAnyKind(english) && this.childToolName(element, english) === null;
    if (dom.matches(element, TIMELINE_TITLE_SELECTOR)) return linksThread(element) || this.agentRow(element);
    // The ongoing indicator's heading (#358): its `title` is the heading.
    if (dom.matches(element, ONGOING_TITLE_SELECTOR)) return this.headingRow(element, "ongoing");
    if (dom.matches(element, FILE_PATH_TITLE_SELECTOR)) return true;
    // A comment's image in the Tasks app: its button's `title` is the file's name (#440).
    if (dom.matches(element, TASK_ATTACHMENT_TITLE_SELECTOR)) return true;
    if (this.commitOrCell(element)) return true;
    if (dom.matches(element, PATH_TITLE_SELECTOR) && showsPath(element)) return true;
    return dom.attribute(element, "aria-expanded") !== "true" && this.providerTitle(element, english);
  }

  /**
   * Whether `element` is the Tasks app's image viewer (`TASK_VIEWER_SELECTOR`,
   * bb 0.52 `tp`): the dialog whose first child is the image, its
   * `aria-label` the file's name (#440).
   */
  private taskViewer(element: Element): boolean {
    if (!dom.matches(element, TASK_VIEWER_SELECTOR)) return false;
    // A dialog's first child may be a form (`dom`).
    const first = dom.firstElementChild(element);
    return first !== null && dom.localName(first) === "img";
  }

  /**
   * Whether `element`'s `title` repeats the user content it holds and
   * nothing else: a commit's short sha and subject (`COMMIT_SELECTOR`, the
   * commit chip's "<sha> · <subject>", the Diff tab picker's item "<sha>
   * <subject>"), or a CSV file's cell (`CSV_CELL_SELECTOR`, the `td` or
   * `th` around its text).
   */
  private commitOrCell(element: Element): boolean {
    // Any element with a hint, and its children: any may be a form (`dom`).
    const cell = dom.firstElementChild(element);
    if (cell !== null && dom.matches(cell, CSV_CELL_SELECTOR)) return true;
    const subject = dom.lastElementChild(element);
    return subject !== null && dom.matches(element, "span") && dom.matches(subject, COMMIT_SELECTOR) && !this.namedByBb(subject);
  }

  /**
   * Whether `english`, the `aria-label` of `element`, an item of a usage
   * location's menu (the usage panel's, on a desktop), is the name the item
   * shows (`usageLocationShown`), kept as written.
   */
  private usageItemHint(element: Element, english: string): boolean {
    if (!dom.matches(element, '[role="menuitemradio"],[role="menuitem"]')) return false;
    const name = dom.querySelector(element, USAGE_ITEM_NAME);
    return name !== null && this.usageLocationShown(name) && this.englishTextOf(name, true, NAME_TEXT_LENGTH) === english;
  }

  /**
   * Whether `english`, the `aria-label` of `element`, is the name of the
   * machine whose checkbox `element` is (`MACHINE_CHECKBOX_SELECTOR`): the
   * name beside it in its `label`, kept as written (`MACHINE_NAME_SELECTOR`).
   */
  private machineCheckbox(element: Element, english: string): boolean {
    const name = dom.matches(element, MACHINE_CHECKBOX_SELECTOR) ? dom.maybe.querySelector(dom.parent(element), MACHINE_CHECKBOX_NAME) : null;
    return name != null && this.englishTextOf(name, true, NAME_TEXT_LENGTH) === english;
  }

  /**
   * Whether the timeline row `row` (`TIMELINE_TITLE_SELECTOR`) shows an
   * agent's words: a question, a command, a tool, a path as the agent or
   * its provider wrote it, after bb's lead (agent-words.ts).
   */
  private agentRow(row: Element): boolean {
    // Its first child may be a form (`dom`).
    const link = dom.firstElementChild(row);
    if (link !== null && dom.matches(link, ROW_LINK)) return false;
    if (dom.matches(row, REASONING_TITLE_SELECTOR)) return this.headingRow(row, "row");
    // A lead built from a tool's name before a piece of the provider's, told
    // from bb's decorations by its markup (#358).
    const first = dom.firstElementChild(row);
    const second = first === null ? null : dom.nextElementSibling(first);
    if (first !== null && second !== null && !dom.matches(second, ROW_DECORATION) && isValueToolLead(this.pieceEnglish(first))) {
      return true;
    }
    const pieces = rowPieces(row);
    if (pieces.some((piece, index) => index > 0 && dom.matches(piece, ROW_FILE_PIECE))) return true;
    return rowHoldsAgentWords(pieces.map((piece) => this.pieceEnglish(piece)));
  }

  /**
   * Whether the reasoning row or the ongoing indicator `row` (#358,
   * `headingPlace`) shows the heading of the agent's reasoning, not bb's
   * own words there (`isReasoningHeading`): its `title` is the heading.
   */
  private headingRow(row: Element, where: "row" | "ongoing"): boolean {
    const piece = dom.firstElementChild(row);
    return piece !== null && isReasoningHeading(this.englishTextOf(piece, true, NAME_TEXT_LENGTH), where);
  }

  /**
   * The sentence of bb's around a name that `node` is a piece of: the text
   * nodes of its element read a sentence of `NAME_SENTENCES` (bb's English,
   * exactly as written), and `names` marks the pieces in a name's place.
   * The own text of `MACHINE_NAME_TEXT_SELECTOR` is a name by itself, and
   * so is the first own text of `GITHUB_LOGIN_TEXT_SELECTOR`, a login before
   * bb's " (you)", and the only own text of `GITHUB_REPO_TEXT_SELECTOR` that
   * reads a repository's full name ("owner/name"). `null` for anything
   * else.
   */
  private sentenceOf(node: Text): NameSentence | null {
    const parent = node.parentElement;
    if (parent === null || this.englishOf(node).trim().length === 0) return null;
    // Any text's parent: it may be a form (`dom`).
    if (dom.matches(parent, MACHINE_NAME_TEXT_SELECTOR)) return { texts: [node], names: [true], at: 0 };
    if (dom.matches(parent, GITHUB_LOGIN_TEXT_SELECTOR) && this.firstOwnText(parent) === node) {
      return { texts: [node], names: [true], at: 0 };
    }
    if (
      GITHUB_REPOSITORY.test(this.englishOf(node).trim()) &&
      dom.matches(parent, GITHUB_REPO_TEXT_SELECTOR) &&
      node.nextSibling === null &&
      node.previousSibling === null
    ) {
      return { texts: [node], names: [true], at: 0 };
    }
    if (node.previousSibling === null && node.nextSibling === null) return null;
    const texts: Text[] = [];
    let read = 0;
    for (let child = dom.firstChild(parent); child !== null; child = dom.nextSibling(child)) {
      read += 1;
      if (read > SENTENCE_NODES) return null;
      if (dom.nodeType(child) !== Node.TEXT_NODE || this.englishOf(child as Text).trim().length === 0) continue;
      if (texts.length === NAME_SENTENCE_PIECES) return null;
      texts.push(child as Text);
    }
    const at = texts.indexOf(node);
    if (at < 0 || texts.length < 2) return null;
    const names = sentenceNames(texts.map((text) => this.englishOf(text)));
    return names === null ? null : { texts, names, at };
  }

  /** The first text of `element`'s own that is not whitespace only, or `null`. */
  private firstOwnText(element: Element): Text | null {
    for (let child = dom.firstChild(element); child !== null; child = dom.nextSibling(child)) {
      if (dom.isText(child) && this.englishOf(child).trim().length > 0) return child;
    }
    return null;
  }

  /** The English of a text node: our translation reads as its original. */
  private englishOf(text: Text): string {
    return this.writtenText.get(text) === text.data ? (this.originalText.get(text) ?? text.data) : text.data;
  }

  /**
   * The whitespace between the pieces of a row that its translation
   * empties (`RowMatch.spaces`); whitespace in a protected area is never
   * emptied.
   */
  private emptiedSpaces(found: RowPieces, match: RowMatch): Text[] {
    const spaces: Text[] = [];
    for (let index = 0; index + 1 < match.texts.length; index += 1) {
      if (match.spaces[index] !== false) continue;
      for (const space of found.spaces[match.start + index + 1] ?? []) {
        if (!this.lockedPiece(space, space.parentElement!, null)) spaces.push(space);
      }
    }
    return spaces;
  }

  /**
   * Writes a matched row: every translated piece gets its slot's text (with
   * its edge whitespace kept), the whitespace-only nodes at a boundary
   * without a space are emptied, and a fixed piece shows its English. Nothing
   * else is touched, and nothing is written when a piece already belongs to
   * another row or a slot's text still holds a marker.
   *
   * A row read piece by piece (`RowMatch.pieceWise`: the user's entries
   * translate one of its pieces) shows each translated piece as a label of
   * its own (`labelText`, the user's word where they have one) and keeps
   * every space; its fixed pieces show their English all the same, as
   * values, never labels (#171).
   */
  private applyRow(found: RowPieces, match: RowMatch): boolean {
    const count = match.texts.length;
    const members = found.nodes.slice(match.start, match.start + count);
    if (members.length !== count) return false;
    const writes: [Text, string, string][] = [];
    const fixed: Text[] = [];
    for (let index = 0; index < count; index += 1) {
      const member = members[index]!;
      const text = match.texts[index];
      if (this.rowOf.has(member)) return false;
      if (text === null || text === undefined) {
        fixed.push(member);
        continue;
      }
      if (match.pieceWise === true) {
        const english = this.englishOf(member);
        writes.push([member, english, this.labelText(member, english).output ?? english]);
        continue;
      }
      // Decoded and checked when the entry was compiled; a marker never
      // reaches the screen all the same.
      if (text.includes("__BB_")) return false;
      const english = this.englishOf(member);
      const [, leading = "", , trailing = ""] = EDGES.exec(english) ?? [];
      writes.push([member, english, `${leading}${text}${trailing}`]);
    }
    const spaces = this.emptiedSpaces(found, match);
    for (const space of spaces) {
      if (this.rowOf.has(space)) return false;
      writes.push([space, this.englishOf(space), ""]);
    }

    const first = found.reads.indexOf(members[0]!);
    const last = found.reads.indexOf(members[count - 1]!);
    const state: RowState = {
      written: writes.map(([member]) => member),
      fixed,
      container: found.container,
      reads: found.reads,
      english: found.reads.map((text) => this.rowEnglishOf(text)),
      entry: match.entry,
      first: members[0]!,
      spaces,
      inside: new Set(found.reads.slice(first, last + 1)),
      lead: members[match.texts.findIndex((text) => text !== null)] ?? members[0]!,
      pieceWise: match.pieceWise === true,
    };
    this.standIn(state);
    for (const text of found.reads) {
      const rows = this.rowReads.get(text);
      if (rows === undefined) {
        this.rowReads.set(text, new Set([state]));
        continue;
      }
      // A row bb took off the page that no longer holds the text (bb moved
      // it on, a timer into the row it rendered anew) reads it no more.
      for (const other of rows) if (!this.rowHolds(other, text)) rows.delete(other);
      rows.add(state);
    }
    for (const member of fixed) {
      // A value the plugin translated on its own ("Read" as a tool name)
      // gets its English back.
      if (this.writtenText.get(member) === member.data) this.restoreText(member);
      this.rowOf.set(member, state);
    }
    for (const [member, english, next] of writes) {
      // The English this write replaces: the last one bb wrote.
      this.originalText.set(member, english);
      this.writtenText.set(member, next);
      this.touchedText.add(member);
      this.rowOf.set(member, state);
      if (member.data !== next) this.writeText(member, next);
    }
    return true;
  }

  /**
   * `row` stands in its element (`rowsIn`): a change bb makes there takes
   * it apart. A row whose words bb rendered anew off the page (its first
   * translated piece left the element, `rowHolds`) stands there no more:
   * it is let go.
   */
  private standIn(row: RowState): void {
    let rows = this.rowsIn.get(row.container);
    if (rows === undefined) {
      rows = new Set();
      this.rowsIn.set(row.container, rows);
    }
    for (const other of rows) if (other !== row && !dom.contains(row.container, other.lead)) rows.delete(other);
    rows.add(row);
  }

  /**
   * Takes the row of `node` apart: its other pieces that still show the
   * row get their English back and are translated again, on their own or as
   * another row. `node` itself is left to the caller.
   */
  private breakRow(node: Text): void {
    const row = this.rowOf.get(node);
    if (row !== undefined) this.dissolveRow(row, node);
  }

  /**
   * Whether `node` is a fixed piece of a row that still shows something: a
   * change there (a command, a thread's title) leaves the row as it is.
   */
  private holdsRow(node: Text): boolean {
    return this.rowOf.get(node)?.fixed.includes(node) === true && node.data.trim().length > 0;
  }

  /**
   * Takes `row` apart: its pieces that still show it get their English back,
   * and those still on the page are translated again, on their own or as a
   * row anew. `except` is left to the caller.
   */
  private dissolveRow(row: RowState, except: Text | null): void {
    for (const member of this.takeApartRow(row, except)) this.translateTextNode(member);
  }

  /**
   * Takes `row` apart without reading anything again: its pieces that still
   * show it get their English back. Returns those still on the page, but
   * `except`, which is left to the caller.
   */
  private takeApartRow(row: RowState, except: Text | null): Text[] {
    this.rowMisses.clear();
    this.rowsIn.get(row.container)?.delete(row);
    for (const text of row.reads) {
      const rows = this.rowReads.get(text);
      rows?.delete(row);
      if (rows?.size === 0) this.rowReads.delete(text);
    }
    const again: Text[] = [];
    for (const member of [...row.written, ...row.fixed]) {
      if (this.rowOf.get(member) !== row) continue;
      this.rowOf.delete(member);
      if (member === except) continue;
      if (this.writtenText.get(member) === member.data) this.restoreText(member);
      if (member.isConnected) again.push(member);
    }
    return again;
  }

  /**
   * Whether a label's translation may depend on where it is: its English has
   * a context entry (its key, or the key without its mark) or is a plugin
   * name.
   */
  private dependsOnPlace(english: string): boolean {
    if (this.context === null && this.pluginNames === null) return false;
    const key = normalizeKey(english);
    if (this.pluginNames?.has(key) === true) return true;
    if (this.context === null) return false;
    if (this.context.has(key)) return true;
    const punctuation = TRAILING_PUNCTUATION.exec(key);
    return punctuation !== null && this.context.has(punctuation[1]!);
  }

  /**
   * Whether the label `key` names a third-party plugin where it stands, so it
   * stays English: `self` is its text node, or the element whose attribute it
   * is, and `element` the label's element. Within `PLUGIN_ITEM_DEPTH` levels
   * above the label it looks first for what names the plugin outright:
   *
   * - a link to the plugin's page (`…/plugins/<id>` on this page's origin),
   * - bb's row of the installed plugin (`data-testid="plugin-row-<id>"`),
   * - while the window shows the plugin's page, the mark of what is shown:
   *   the current page (`aria-current="page"`, the breadcrumb) or the
   *   pressed or selected tab of a toolbar (the right panel's tab).
   *
   * A text label is also the plugin's name where bb writes one with nothing
   * around it that says whose it is (`inPluginSlot`): its install dialog,
   * its notices about an install or an update, the banner of plugins that
   * are not running.
   *
   * Otherwise, nearest first, it looks for the plugin's description as a
   * text of its own, read as bb's English, in the smallest element around
   * the label that has one: the plugin's card or header. That element must
   * not read the name a second time, or it holds more than one item (a
   * heading over a grid of cards).
   *
   * The DOM is read only for a key that is a discovered name.
   */
  private showsPlugin(
    key: string,
    self: Node,
    element: Element | null,
    plugin: PluginIdentity | undefined = this.pluginNames?.get(key),
  ): boolean {
    if (plugin === undefined || element === null) return false;
    const chain: Element[] = [];
    for (
      let current: Element | null = element;
      current !== null && chain.length < PLUGIN_ITEM_DEPTH;
      current = current === this.root ? null : dom.parent(current)
    ) {
      chain.push(current);
    }
    if (chain.some((current) => this.namesPlugin(current, plugin))) return true;
    if (self !== element && this.inPluginSlot(key, element, plugin)) return true;
    if (plugin.descriptions.size === 0) return false;

    let budget = PLUGIN_ITEM_TEXTS;
    let inner: Node = self;
    for (const current of chain) {
      // The element of a hint is the label itself: its text may read the
      // same and is not a second item.
      if (current !== self) {
        let described = false;
        for (const child of dom.childNodes(current)) {
          if (child === inner) continue;
          const read = this.readItem(child, key, plugin, budget);
          if (read.found === "same-name") return false;
          if (read.found === "description") described = true;
          budget = read.budget;
          if (budget <= 0) break;
        }
        if (described) return true;
        if (budget <= 0) return false;
      }
      inner = current;
    }
    return false;
  }

  /** Whether `element` names `plugin` outright: a link, a row, its page's mark. */
  private namesPlugin(element: Element, plugin: PluginIdentity): boolean {
    if (dom.localName(element) === "a") {
      const href = dom.attribute(element, "href");
      const id = href === null ? null : pluginIdOfHref(href, dom.baseURI(dom.ownerDocument(element)!));
      if (id !== null && plugin.ids.has(id)) return true;
    }
    const testId = dom.attribute(element, "data-testid");
    if (testId?.startsWith(PLUGIN_ROW) === true && plugin.ids.has(testId.slice(PLUGIN_ROW.length))) return true;
    const path = dom.defaultView(dom.ownerDocument(element)!)?.location.pathname;
    // The header of a plugin's settings (Settings → Plugins → <plugin>):
    // the address names the plugin, the switch at the header's end says
    // its id (#246).
    if (dom.localName(element) === "header" && path !== undefined && isPluginSettingsPath(path)) {
      const id = pluginIdOfPath(path);
      if (id !== null && plugin.ids.has(id) && dom.maybe.matches(dom.lastElementChild(element), 'button[role="switch"]') === true) return true;
    }
    if (!marksShown(element)) return false;
    const here = path === undefined ? null : pluginIdOfPath(path);
    return here !== null && plugin.ids.has(here);
  }

  /**
   * Whether `element`, which reads `key` and nothing else, is where bb 0.52
   * writes a plugin's name with nothing around it that says whose it is but
   * a caption of bb's (`PLUGIN_CAPTIONS`) or the plugin's id. Each place is
   * matched by its position as bb builds it:
   *
   * - the app toast: its description, under its one title, a caption (a
   *   notice about an install or an update);
   * - NotificationCenterPanel: the second of the three texts of a row (title,
   *   description, time), under a caption;
   * - ToolsView's install dialog: in a dialog, the row of a catalog entry's
   *   icon, its name and its id, the name where the id is the plugin's, or
   *   the id itself where it reads the same as the name, unless the source
   *   under the row is bb's own (`builtin:…`);
   * - ToolsView's banner of plugins that are not running: the first text of
   *   a row's details (name, condition), where the row's button is labelled
   *   "View details for <name>" and the banner's heading is a caption.
   *
   * Everything is read as bb's English. Should bb change one of these
   * places, the name there is translated until the place is matched anew.
   * Nothing else counts: a caption or an id elsewhere on the page, or in
   * another text of the same notice, row or banner, says nothing about it.
   */
  private inPluginSlot(key: string, element: Element, plugin: PluginIdentity): boolean {
    const parent = dom.parent(element);
    if (parent === null || this.englishTextOf(element) !== key) return false;

    if (dom.matches(element, TOAST_DESCRIPTION)) {
      let current: Element | null = parent;
      for (let level = 0; current !== null && level < TOAST_TITLE_DEPTH; level += 1) {
        const titles = dom.querySelectorAll(current, TOAST_TITLE);
        if (titles.length > 0) return titles.length === 1 && isPluginCaption(this.englishTextOf(titles[0]!));
        current = dom.parent(current);
      }
      return false;
    }

    const texts = dom.children(parent);
    if (dom.parentMatches(parent, NOTIFICATION_ROW)) {
      return texts.length === 3 && texts[1] === element && isPluginCaption(this.englishTextOf(texts[0]!));
    }

    if (texts.length === 3 && dom.matches(texts[0]!, ENTRY_ICON) && dom.closest(parent, DIALOG) !== null) {
      // The entry's source under the row: one bundled with bb is bb's own
      // plugin, whatever third-party entry shares its id.
      const source = dom.nextElementSibling(parent);
      if (source !== null && this.englishTextOf(source).startsWith(BUILTIN_SOURCE)) return false;
      const [, name, id] = texts;
      if (element === name) return plugin.ids.has(this.englishTextOf(id!));
      return element === id && plugin.ids.has(key) && this.englishTextOf(name!) === key;
    }

    const item = dom.parent(parent);
    if (item === null || dom.localName(item) !== "li" || texts[0] !== element || dom.closest(element, "button") !== null) return false;
    const label = `${VIEW_DETAILS_FOR}${key}`;
    const named = [...dom.querySelectorAll(item, "button")].some(
      (button) =>
        !dom.contains(parent, button) && normalizeKey(this.originalAttribute(button, "aria-label") ?? "") === label,
    );
    if (!named) return false;
    const heading = dom.maybe.querySelector(dom.maybe.closest(dom.parent(item), "section"), ":scope > h2");
    return heading != null && isPluginCaption(this.englishTextOf(heading));
  }

  /**
   * The text of `element` as bb wrote it, normalized (`exact`: as it is):
   * our translations inside read as their originals. Empty for text longer
   * than `limit`, by default a label's (a name a place shows is read whole,
   * `NAME_TEXT_LENGTH`).
   */
  private englishTextOf(element: Element, exact = false, limit = SLOT_TEXT_LENGTH): string {
    let text = "";
    const walker = bbTextWalker(element);
    for (let current = walker.nextNode(); current !== null; current = walker.nextNode()) {
      text += this.englishOf(current as Text);
      if (text.length > limit) return "";
    }
    return exact ? text : normalizeKey(text);
  }

  /**
   * Reads the texts of `node` (itself, or the text nodes inside) as bb's
   * English, at most `budget` of them: `found` is "same-name" when one reads
   * `key` (another item), otherwise "description" when one is the plugin's
   * description; `budget` is what is left.
   */
  private readItem(
    node: Node,
    key: string,
    plugin: PluginIdentity,
    budget: number,
  ): { found: "same-name" | "description" | null; budget: number } {
    let found: "same-name" | "description" | null = null;
    let left = budget;
    const read = (text: Text): boolean => {
      left -= 1;
      const data = this.writtenText.get(text) === text.data ? (this.originalText.get(text) ?? text.data) : text.data;
      // Longer than any description could be once its whitespace is collapsed.
      if (data.length > MAX_DESCRIPTION_LENGTH * 2) return false;
      const normalized = normalizeKey(data);
      if (normalized === key) {
        found = "same-name";
        return true;
      }
      if (plugin.descriptions.has(normalized)) found = "description";
      return false;
    };
    if (dom.isText(node)) {
      read(node as Text);
    } else if (dom.isElement(node) && !isPluginUi(node)) {
      const walker = bbTextWalker(node);
      for (let current = walker.nextNode(); current !== null && left > 0; current = walker.nextNode()) {
        if (read(current as Text)) break;
      }
    }
    return { found, budget: left };
  }

  /**
   * The context lookup of a label: `self` is its text node, or the element
   * whose attribute it is, and `element` the label's element (the text's
   * parent, or the element itself). The DOM is read only for a key that has
   * context entries, and only as far as an entry needs.
   */
  private contextAt(self: Node, element: Element | null): ContextLookup | null {
    const rules = this.context;
    if (rules === null) return null;
    let probe: ContextProbe | null = null;
    return (key) => {
      if (!rules.has(key)) return undefined;
      probe ??= this.probe(self, element);
      return rules.resolve(key, probe);
    };
  }

  /**
   * The surroundings of a label as bb's English: a translation of ours (an
   * ancestor's aria-label, a sibling's text) is read as the original it
   * replaced, so an entry's condition holds whether or not the plugin got
   * there first.
   */
  private probe(self: Node, element: Element | null): ContextProbe {
    return {
      // `element`, any text's parent or element with a hint, may be a form (`dom`).
      ancestorAriaLabels: () => this.ancestorAriaLabels(element === self && element !== null ? dom.parent(element) : element),
      siblingTexts: () => this.siblingTexts(self, element),
      settingsSection: () => {
        const title = dom.maybe.attribute(element === null ? null : dom.closest(element, SETTINGS_SECTION), "data-settings-anchor");
        return title === null || title === undefined ? null : normalizeKey(title);
      },
      timelineRowPart: () => (self !== element && element !== null && isRowLead(element) ? "lead" : null),
      siblingIcons: () => this.siblingIcons(self, element),
      inMarkup: (markup) => inMarkup(self, element, markup),
      plugin: () => dom.maybe.attribute(element === null ? null : dom.closest(element, "[data-bb-plugin]"), "data-bb-plugin") ?? null,
    };
  }

  private *ancestorAriaLabels(from: Element | null): Generator<string> {
    for (let element = from; element !== null; element = dom.parent(element)) {
      const label = this.originalAttribute(element, "aria-label");
      if (label !== null) yield normalizeKey(label);
    }
  }

  /**
   * What is next to a label: the nodes beside its element and, for a text
   * node, beside the text inside its element. Text and hint of one element
   * look at the same siblings.
   */
  private *siblingTexts(self: Node, element: Element | null): Generator<string> {
    if (element === null) return;
    // Any text's parent, and its parent: either may be a form (`dom`).
    const levels: [Node, Element | null][] = [[element, dom.parent(element)]];
    if (self !== element) levels.unshift([self, element]);
    for (const [node, container] of levels) {
      if (container === null) continue;
      for (const [sibling, text] of this.childTexts(container)) {
        if (sibling !== node && text !== null && text.length > 0) yield text;
      }
    }
  }

  /**
   * The icons next to a label's text, by the name bb gives them
   * (`data-icon` on the icon's root, an `svg` or its placeholder while it
   * loads): only the text node's own siblings. A text in an element of its
   * own beside an icon is a value more often than bb's word (the Tasks
   * plugin's linked project after its arrow), and an attribute has no icon
   * beside it.
   */
  private *siblingIcons(self: Node, element: Element | null): Generator<string> {
    if (element === null || self === element) return;
    // Any text's parent and its children: any may be a form (`dom`).
    for (const sibling of dom.children(element)) {
      const icon = dom.attribute(sibling, "data-icon");
      if (icon !== null && icon.length > 0) yield icon;
    }
  }

  /**
   * The original texts of a container's children, read once per pass: a list
   * of a hundred rows reads its rows once, not once per row.
   */
  private childTexts(container: Element): readonly (readonly [ChildNode, string | null])[] {
    let texts = this.childTextCache.get(container);
    if (texts === undefined) {
      texts = [...dom.childNodes(container)].map((child) => [child, this.originalTextOf(child)] as const);
      this.childTextCache.set(container, texts);
    }
    return texts;
  }

  /** An attribute as bb wrote it: our translation reads as its original. */
  private originalAttribute(element: Element, attribute: string): string | null {
    // Asked of every ancestor (`ancestorAriaLabels`): one may be a form (`dom`).
    const value = dom.attribute(element, attribute);
    if (value === null) return null;
    if (this.writtenAttributes.get(element)?.get(attribute) === value) {
      return this.originalAttributes.get(element)?.get(attribute) ?? value;
    }
    return value;
  }

  /**
   * The text of a node as bb wrote it, normalized: our translations inside
   * read as their originals. `null` for text too long to be a label.
   */
  private originalTextOf(node: Node): string | null {
    // Any child of an element: it may be a form (`dom`).
    if (dom.isText(node)) {
      const text = node;
      const data =
        this.writtenText.get(text) === text.data ? (this.originalText.get(text) ?? text.data) : text.data;
      return data.length > SIBLING_TEXT_LIMIT ? null : normalizeKey(data);
    }
    if (!dom.isElement(node) || isPluginUi(node)) return null;
    let joined = "";
    const walker = bbTextWalker(node);
    for (let current = walker.nextNode(); current !== null; current = walker.nextNode()) {
      const text = current as Text;
      joined +=
        this.writtenText.get(text) === text.data ? (this.originalText.get(text) ?? text.data) : text.data;
      if (joined.length > SIBLING_TEXT_LIMIT) return null;
    }
    return normalizeKey(joined);
  }

  /**
   * The editor placeholder lives inside `.ProseMirror`, where attributes must
   * not be touched, so it is translated by CSS `content` instead.
   */
  private installPlaceholderStyle(): void {
    this.removePlaceholderStyle?.();
    const css = buildPlaceholderCss(
      this.editorPlaceholders,
      (english) => translateValue(this.dictionary, english, this.templates),
      this.foundPlaceholders,
    );
    this.removePlaceholderStyle = installPlaceholderStyle(dom.ownerDocument(this.root), css);
    this.pageEpoch += 1;
  }

  /**
   * Reads the editor placeholders in `element`, itself included, and never
   * writes there (`EDITOR_INSIDE_SELECTOR`). A value the stylesheet has no
   * rule for yet that the dictionary or a template translates gets one, and
   * the stylesheet is built anew: Bulk reply's "Write a follow-up for all 3
   * threads" carries a number, which no fixed list holds (#140). An editor
   * where bb's English stays (`PLACEHOLDER_KEPT_SELECTOR`, from the editor
   * up) is not looked at, and the rule does not reach there.
   */
  private notePlaceholders(element: Element): void {
    if (this.editorPlaceholders.length === 0) return;
    // In a kept place every editor is: a long message or diff is not searched.
    // `element` as the prototypes have it: it may be a form (`dom`).
    const editor = dom.closest(element, EDITOR_SELECTOR);
    if (editor !== null ? editorKept(editor) : dom.closest(element, PLACEHOLDER_KEPT_SELECTOR) !== null) return;
    const own = dom.matches(element, EDITOR_PLACEHOLDER_SELECTOR) ? [element] : [];
    let added = false;
    for (const candidate of [...own, ...dom.querySelectorAll(element, EDITOR_PLACEHOLDER_SELECTOR)]) {
      const value = dom.attribute(candidate, "data-placeholder");
      if (value === null || this.placeholderRules.has(value) || this.placeholderMisses.has(value)) continue;
      if (editorKept(dom.closest(candidate, EDITOR_SELECTOR)!)) continue;
      if (translateValue(this.dictionary, value, this.templates) === null) {
        // Forgotten all at once when it grows: looked up again, never stuck.
        if (this.placeholderMisses.size >= MAX_FOUND_PLACEHOLDERS) this.placeholderMisses = new Set();
        this.placeholderMisses.add(value);
        continue;
      }
      if (this.foundPlaceholders.length >= MAX_FOUND_PLACEHOLDERS) break;
      this.foundPlaceholders.push(value);
      this.placeholderRules.add(value);
      added = true;
    }
    if (added && this.enabled) this.installPlaceholderStyle();
  }

  /** Whether the plugin holds something of `node`: a write, or a place in a row. */
  private tracks(node: Text): boolean {
    return this.originalText.has(node) || this.rowOf.has(node);
  }

  /** Gives a text of ours its English back, in a place that keeps bb's English. */
  private giveBack(node: Text): void {
    // A fixed piece (a thread's title in a row) may change and the row
    // holds; a piece the row wrote takes it apart, and so does one bb
    // moved out of the row's element (`leftRow`).
    const row = this.rowOf.get(node);
    if (row !== undefined && !dom.contains(row.container, node)) this.leftRow(node, row, node);
    else if (!this.holdsRow(node)) this.breakRow(node);
    // Our string goes back; one bb wrote over since stays, and the old
    // pair is forgotten either way, so that a name typed later that reads
    // like our old translation is not taken for ours.
    this.restoreText(node);
  }

  /**
   * Restores the original labels of every node we changed, and forgets the
   * work waiting for the next flush, which would translate them again (an
   * element a walk cut short queued to be read again, #251).
   */
  revert(): void {
    this.removePlaceholderStyle?.();
    this.removePlaceholderStyle = null;
    this.removeLayoutStyle?.();
    this.removeLayoutStyle = null;

    for (const node of this.touchedText) this.restoreText(node);
    this.touchedText.clear();
    // The rows whose texts went back are bb's again: their titles too (#451).
    this.rowTitlesDue.clear();
    this.rowOf = new WeakMap();
    this.rowsIn = new WeakMap();
    this.staleRows = new Set();
    this.rowReads = new WeakMap();
    this.rowWaits = new WeakSet();
    this.rowLeads = new WeakMap();
    this.touched = new Touched();
    this.spareTouched = new Touched();
    this.queue = new Set();
    this.added = new Set();
    this.rowSlotMemo = new Map();
    this.endPass();
    // A hint of ours inside the prompt editor is not written even now.
    for (const element of this.touchedAttributes) this.restoreAttributes(element);
    this.touchedAttributes.clear();
    // An open menu's button got its English back: its drawer's title did too (#451).
    this.drawersDue = false;
  }

  /**
   * Puts the English back into a text we translated and forgets it. If
   * someone else wrote over our string since, theirs stays.
   */
  private restoreText(node: Text): void {
    const original = this.originalText.get(node);
    if (original === undefined) return;
    if (node.data === this.writtenText.get(node)) this.writeText(node, original);
    this.forgetText(node);
  }

  /** Forgets the pair of a text bb wrote over since our write. */
  private forgetOverwrittenText(node: Text): void {
    const written = this.writtenText.get(node);
    if (written !== undefined && written !== node.data) this.forgetText(node);
  }

  /** Forgets a text of ours, leaving it as it reads. */
  private forgetText(node: Text): void {
    this.writtenText.delete(node);
    this.originalText.delete(node);
    this.touchedText.delete(node);
  }

  /** Forgets one hint of ours on `element`, leaving it as it reads. */
  private forgetAttribute(element: Element, attribute: string): void {
    const originals = this.originalAttributes.get(element);
    originals?.delete(attribute);
    this.writtenAttributes.get(element)?.delete(attribute);
    if (originals !== undefined && originals.size > 0) return;
    this.originalAttributes.delete(element);
    this.writtenAttributes.delete(element);
    this.touchedAttributes.delete(element);
  }

  /** Writes a text of ours (`settleWrite`). */
  private writeText(node: Text, value: string): void {
    if (this.longBlank.size > 0) this.longBlank.delete(node);
    // A selector sees a text only by whether its element is empty (`pageEpoch`).
    if ((node.data.length === 0) !== (value.length === 0)) this.pageEpoch += 1;
    node.data = value;
    this.settleWrite(node, "characterData", null);
    this.noteRowTitle(node);
  }

  /**
   * Notes the timeline row whose piece holds `node`, a text we just wrote
   * or a node bb changed (`rowTitlesDue`): the row's `title` is read again
   * after the walk or the flush. A
   * piece is a child of the row's title element (`TIMELINE_TITLE_SELECTOR`),
   * its text at most two elements deeper (a link, a file's name).
   */
  private noteRowTitle(node: Node): void {
    // Any node's parent and theirs: any may be a form (`dom`).
    let element = dom.isElement(node) ? node : dom.parent(node);
    for (let depth = 0; element !== null && depth < ROW_TITLE_DEPTH; depth += 1, element = dom.parent(element)) {
      if (dom.localName(element) === "span" && dom.hasAttribute(element, "title")) {
        if (dom.matches(element, TIMELINE_TITLE_SELECTOR)) this.rowTitlesDue.add(element);
        return;
      }
    }
  }

  /**
   * Reads the title of each drawer on the page again (`drawersDue`): its
   * heading, which its `aria-labelledby` names (`sheetTitle`).
   */
  private rereadDrawerTitles(): void {
    if (!this.drawersDue) return;
    this.drawersDue = false;
    const document = dom.ownerDocument(this.root) ?? globalThis.document;
    for (const sheet of dom.documentQuerySelectorAll(document, GROUP_SHEET)) {
      try {
        const id = dom.attribute(sheet, "aria-labelledby");
        const heading = id === null || id.length === 0 ? null : dom.getElementById(document, id);
        if (heading === null || !dom.contains(sheet, heading)) continue;
        for (const child of [...dom.childNodes(heading)]) if (dom.isText(child)) this.translateTextNode(child);
      } catch (error) {
        this.survive(error, sheet);
      }
    }
  }

  /** Whether a drawer is on the page (`GROUP_SHEET`), looked up once a batch of bb's changes (`drawerSeen`). */
  private drawerOpen(): boolean {
    this.drawerSeen ??= dom.documentQuerySelector(dom.ownerDocument(this.root) ?? globalThis.document, GROUP_SHEET) !== null;
    return this.drawerSeen;
  }

  /**
   * Reads the `title` of each timeline row whose pieces we changed
   * (`rowTitlesDue`) again, once the pieces are as the pass leaves them.
   */
  private rereadRowTitles(): void {
    if (this.rowTitlesDue.size === 0) return;
    const due = [...this.rowTitlesDue];
    this.rowTitlesDue.clear();
    for (const row of due) {
      try {
        if (dom.isConnected(row)) this.translateAttributes(row);
      } catch (error) {
        this.survive(error, row);
      }
    }
  }

  /** Writes a hint of ours, or removes it (`null`; `settleWrite`). */
  private writeAttribute(element: Element, attribute: string, value: string | null): void {
    // As the prototype has it: it may be a form (`dom`).
    if (value === null) dom.removeAttribute(element, attribute);
    else dom.setAttribute(element, attribute, value);
    // After the write, and whatever a custom element's callback did with it (`pageEpoch`).
    this.pageEpoch += 1;
    this.settleWrite(element, "attributes", attribute);
    // An open menu's button says something else now: the drawers say it too (#451).
    if (attribute === "aria-label" && dom.matches(element, OPEN_MENU_TRIGGER)) this.drawersDue = true;
  }

  /**
   * Takes the changes a write of ours just made off the observer: the
   * write's own change is no news, and anything that came with it (code
   * the write set off, like a custom element's callback, also on the same
   * element) is someone else's and taken in at once, before the pass goes
   * on. Nothing else can be pending in a flush: it starts by taking what
   * the observer holds.
   *
   * Code that took the written node off the page in a walk, or an element
   * around it (a custom element that removes itself when the plugin
   * writes its hint), ends the walk there: the element the node was taken
   * out of is read whole in the next flush, as if bb had moved it in
   * (`added`), so what the walk would have read after it in that element
   * is read (#251). Not outside a walk: what `revert` writes back stays.
   */
  private settleWrite(target: Node, type: MutationRecordType, attribute: string | null): void {
    const records = this.observer?.takeRecords();
    if (records === undefined || records.length === 0) return;
    const [first] = records;
    const own = first!.target === target && first!.type === type && first!.attributeName === attribute;
    const others = own ? records.slice(1) : records;
    if (others.length === 0) return;
    if (this.walkDepth > 0 && !dom.isConnected(target)) {
      for (const record of others) {
        if (record.type !== "childList" || !dom.isConnected(record.target)) continue;
        for (const removed of record.removedNodes) {
          if (!dom.contains(removed, target)) continue;
          this.queue.add(record.target);
          if (this.rows !== null) this.added.add(record.target);
          break;
        }
      }
    }
    this.receive(others);
  }

  /**
   * The same for the hints of `element`: only values still ours go back.
   * Inside the prompt editor nothing is written (`EDITOR_INSIDE_SELECTOR`):
   * a hint still ours stays as it is, and ours, so that it goes back once
   * it leaves the editor for a protected area; one bb wrote over since is
   * forgotten. The editor is looked for before each write: one of them
   * (a custom element's callback) may have moved the element inside.
   */
  private restoreAttributes(element: Element, keep: OwnHints = null): void {
    if (keep === "all") return;
    const originals = this.originalAttributes.get(element);
    if (originals === undefined) return;
    const written = this.writtenAttributes.get(element);
    for (const [attribute, original] of [...originals]) {
      // A changed file's `title` stays read (#457).
      if (keep === attribute) continue;
      const ours = dom.attribute(element, attribute) === written?.get(attribute);
      if (ours && dom.matches(element, EDITOR_INSIDE_SELECTOR)) continue;
      this.forgetAttribute(element, attribute);
      if (ours) this.writeAttribute(element, attribute, original);
    }
  }

  /**
   * Restores what we translated inside `element`, which is no place for
   * it: every hint (but in the prompt editor), and each text of ours where
   * text keeps bb's English (`keepsEnglish`); a hint-only area, such as the
   * inside of a read-only editor, leaves its text as it is. Nothing is
   * translated here, and a text the plugin holds nothing of is not looked at,
   * but where bb moved `element`: a row bb took off the page that bb moved
   * it out of reads it no more (`letGo`; a timer moved into a message).
   */
  private restoreWithin(element: Element, moved: boolean, own: OwnHints = this.ownHints(element)): void {
    // A message's action buttons keep what they read (#460), and a changed
    // file's `title` (#457): `own`, for `element`, when the caller knows it.
    this.restoreAttributes(element, own);
    const walker = dom.createTreeWalker(dom.ownerDocument(element)!, element, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let current = walker.nextNode(); current !== null; current = walker.nextNode()) {
      if (dom.isText(current)) {
        const text = current;
        if (moved) this.letGo(text);
        if (!this.tracks(text)) continue;
        if (this.keepsEnglish(text.parentElement)) this.giveBack(text);
        else this.forgetOverwrittenText(text);
      } else {
        this.restoreAttributes(current as Element, this.ownHints(current as Element));
      }
    }
  }

  /** Untranslated strings, most frequent first. */
  missingStrings(limit = 100): readonly { text: string; count: number }[] {
    return [...this.missing.entries()]
      .map(([text, count]) => ({ text, count }))
      .sort((left, right) => right.count - left.count || (left.text < right.text ? -1 : 1))
      .slice(0, limit);
  }

  /**
   * `place`: the element the string is in (its text) or on (`hint`: one of
   * its attributes). What is collected is what the server stores
   * (collector.ts): one of bb's strings, or the template a label is an
   * instance of, so a name never leaves the window. A template is sent once
   * per name it is seen with, and the server counts each.
   */
  private recordMissing(raw: string, place: Element, hint: boolean): void {
    if (!this.collectMissing) return;
    // A name a person gave is no label, even one that reads like a label.
    if (closestOf(place, UNCOLLECTED_SELECTOR) !== null) return;
    const stored = this.storedForm(raw);
    if (stored === null) return;
    const key = normalizeKey(raw);
    const seen = this.missing.get(stored);

    if (isTemplate(stored)) {
      // A template holds no name: sent once per name it was seen with,
      // whatever number goes with it.
      const name = `${stored}\n${instanceOf(key)}`;
      if (seen !== undefined) {
        this.missing.set(stored, seen + 1);
        if (this.countedNames.has(name) || this.countedNames.size >= COUNTED_NAMES) return;
      } else {
        if (this.missing.size >= MISSING_CAP) return;
        this.missing.set(stored, 1);
      }
      if (this.countedNames.size < COUNTED_NAMES) this.countedNames.add(name);
      this.pendingMissing.push(stored);
      return;
    }

    // One of bb's strings, sent as it is: once, and not where it is a name
    // that reads like a label. A hint that repeats a name its element shows
    // (the `title` of a toast's button around a thread's title); a text
    // that a label of its sidebar row holds as a name ("Accent" next to
    // "Collapse Accent section").
    if (seen !== undefined) {
      this.missing.set(stored, seen + 1);
      return;
    }
    if (hint ? repeatsName(place, key) : this.namedInRow(place, key)) return;
    if (this.missing.size >= MISSING_CAP) return;
    this.missing.set(stored, 1);
    this.pendingMissing.push(stored);
  }

  /**
   * Whether a label of the sidebar row `place` is in holds `text` as a name
   * ("Accent" next to "Collapse Accent section"), read in bb's English even
   * where we translated it.
   */
  private namedInRow(place: Element, text: string): boolean {
    // Any text's parent: it may be a form (`dom`).
    const row = dom.closest(place, "[data-sidebar-rename-row]");
    if (row === null) return false;
    for (const element of dom.querySelectorAll(row, "[aria-label]")) {
      const label = normalizeKey(this.originalAttribute(element, "aria-label") ?? "");
      if (label !== text && label.includes(text) && namesIn(label).includes(text)) return true;
    }
    return false;
  }

  /** What the collection stores of `raw`, or `null` (remembered per string). */
  private storedForm(raw: string): string | null {
    // Too long to be a label: not even remembered.
    if (raw.length > MAX_STRING_LENGTH * 4) return null;
    const known = this.missingChecks.get(raw);
    if (known !== undefined) return known;
    this.collector ??=
      this.createCollector?.() ??
      new Collector({
        strings: bbStrings(),
        dictionary: this.dictionary,
        patterns: this.templates?.match === undefined ? null : { match: (key) => this.templates!.match!(key) },
      });
    const stored = this.collector.normalize(raw);
    // A string too long to be a label is not remembered either.
    if (stored === null && raw.length > MAX_STRING_LENGTH) return null;
    if (this.missingChecks.size >= MISSING_CHECKS) this.missingChecks.clear();
    this.missingChecks.set(raw, stored);
    return stored;
  }

  private flushMissingSoon(): void {
    if (this.onMissing === undefined) return;
    if (this.pendingMissing.length === 0) return;
    if (this.missingTimer !== null) return;
    this.missingTimer = setTimeout(() => {
      this.missingTimer = null;
      const batch = this.pendingMissing;
      this.pendingMissing = [];
      for (let start = 0; start < batch.length; start += MISSING_BATCH) {
        this.onMissing?.(batch.slice(start, start + MISSING_BATCH));
      }
    }, this.flushDelayMs);
  }

  /**
   * The set of touched nodes holds strong references to them, otherwise there
   * would be nothing to restore on turn-off. Nodes detached from the document
   * are released.
   */
  private pruneTouched(): void {
    if (this.touchedText.size > TOUCHED_PRUNE_THRESHOLD) {
      for (const node of this.touchedText) {
        if (!node.isConnected) this.touchedText.delete(node);
      }
    }
    if (this.touchedAttributes.size > TOUCHED_PRUNE_THRESHOLD) {
      for (const element of this.touchedAttributes) {
        if (!dom.isConnected(element)) this.touchedAttributes.delete(element);
      }
    }
  }
}

/**
 * Whether an editor's placeholder keeps bb's English: a kept place counts
 * from above the editor, which bb marks `translate="no"` itself
 * (placeholder-style.ts PLACEHOLDER_KEPT_SELECTOR).
 */
function editorKept(editor: Element): boolean {
  // The editor's parent may be a form (`dom`).
  const parent = dom.parent(editor);
  return parent !== null && dom.closest(parent, PLACEHOLDER_KEPT_SELECTOR) !== null;
}

/**
 * The handle of the row in a list sorted by dragging that `element`, one of
 * the row's controls (`SORT_ROW_CONTROLS`), stands in: the one handle
 * (`SORT_HANDLE`) among the children of the control's parent or, for a
 * control in a wrapper of its own (a checkbox in its `label`, a button in
 * its `span`), of the wrapper's parent. `null` for the handle itself, for
 * any other element, and for a row with no handle or several.
 */
function sortRowHandle(element: Element): Element | null {
  if (!dom.matches(element, ":is(button, input)[aria-label]") || dom.matches(element, SORT_HANDLE)) return null;
  for (let row = dom.parent(element), depth = 0; row !== null && depth < 2; row = dom.parent(row), depth++) {
    const handles = [...dom.children(row)].filter((child) => dom.matches(child, SORT_HANDLE));
    if (handles.length > 1) return null;
    if (handles.length === 1) return handles[0]!;
  }
  return null;
}

/**
 * The name of the sidebar group whose header holds `element`, and the
 * element showing it, when a person named that group: a section (at any
 * depth), a project other than Personal, or a machine (organized by
 * machine). `null` for bb's own groups ("Threads", "Pinned", Personal, "No
 * machine"), for a thread's row (its title is in its link, `threadTitle`,
 * and in templates only) and outside the sidebar. A machine's group bb
 * names "Unknown machine" is told apart by the caller.
 */
function personNamedGroup(element: Element): { readonly name: string; readonly label: Element } | null {
  const row = dom.closest(element, SIDEBAR_ROW);
  if (row === null) return null;
  const own = (found: Element) => dom.closest(found, SIDEBAR_ROW) === row;
  if ([...dom.querySelectorAll(row, THREAD_LINK)].some(own)) return null;
  const project = dom.maybe.attribute(dom.closest(row, PROJECT_GROUP), "data-sidebar-project-id");
  if (
    dom.closest(row, SECTION_GROUP) === null &&
    (project === undefined || project === PERSONAL_PROJECT) &&
    dom.closest(row, MACHINE_GROUP) === null
  ) {
    return null;
  }
  // The header's name, exactly as bb wrote it: with its `title` in a
  // top-level header, without one in a section nested in a project.
  const label = [...dom.querySelectorAll(row, GROUP_NAME)].find(own);
  const name = dom.maybe.attribute(label, "title") || dom.maybe.textContent(label) || "";
  return label === undefined || name.trim().length === 0 ? null : { name, label };
}

/**
 * What one batch of bb's changes touched of the places whose hints read a
 * name the page shows elsewhere (`Translator.namePlace`): the containers
 * whose hints are read again, each with the selector of those hints and
 * each once; the tooltips a button now names or no longer names; whether a
 * project group's header in the sidebar changed (an open touch sheet reads
 * its name there).
 */
class NamedPlaces {
  readonly hints = new Map<Element, string>();
  readonly tooltips = new Set<Element>();
  /** Elements whose texts are read again (a plugin settings' heading). */
  readonly texts = new Set<Element>();
  readonly sheets = new Set<Element>();
  /** Elements whose own hint reads a name inside them (a machine picker's `title`). */
  readonly own = new Set<Element>();
  /** Rows read again whole: a marketplace's in Settings → Plugin marketplaces. */
  readonly rows = new Set<Element>();
  /**
   * The elements bb changed, any of which may hold the label of a row in a
   * list sorted by dragging (`Translator.sortableLabel`, at any depth of
   * the row): its handle is read again (`queueNamedPlaces`).
   */
  readonly changed = new Set<Element>();
  groups = false;
  private readonly seen = new Set<Element>();
  private readonly seenAdded = new Set<Element>();
  private readonly path: string;
  private readonly document: Document;

  constructor(root: Node) {
    this.document = dom.ownerDocument(root) ?? (root as Document);
    this.path = dom.defaultView(this.document)?.location.pathname ?? "";
  }

  /**
   * bb added (`added`) or changed `node`, or removed something from it: its
   * places (each element once a batch); for a node bb added, also what it
   * brings (a sidebar group, a plugin's heading, a button that names an
   * open tooltip).
   */
  touched(node: Node, added = false): void {
    const deep = added && dom.isElement(node);
    const element = dom.elementOf(node);
    const seen = deep ? this.seenAdded : this.seen;
    if (element === null || seen.has(element)) return;
    seen.add(element);
    // The machine a terminal starts on: its `title` holds the name.
    const picker = dom.closest(element, PICKER_TITLE);
    if (picker !== null && picker !== element) {
      this.own.add(picker);
      return;
    }
    // The composer's project button: its hint holds the name it shows
    // after bb's Folder icon (`projectHintName`).
    const control = dom.closest(element, PROJECT_CONTROL);
    if (control !== null && control !== element) {
      this.own.add(control);
      return;
    }
    // A row of the warm worktrees: its checkbox and the rows nested in it
    // hold its name too.
    const pool = dom.closest(element, LIST_ITEM);
    if (pool !== null && dom.closest(pool, WARM_WORKTREE_PROJECTS) !== null) {
      this.hints.set(pool, "[aria-label]");
      return;
    }
    const header = dom.closest(element, PAGE_HEADER);
    if (header !== null) {
      this.hints.set(header, `${PAGE_HEADER_ACTIONS} [aria-label]`);
      return;
    }
    const row = dom.closest(element, PROJECT_ROW) ?? dom.closest(element, MACHINE_ROW);
    if (row !== null) {
      this.hints.set(row, "[aria-label]");
      // The handle before a project's row reads its name too.
      const handle = dom.previousElementSibling(row);
      const list = dom.parent(row);
      if (list !== null && handle !== null && dom.matches(handle, SORT_HANDLE)) {
        this.hints.set(list, `:scope > ${SORT_HANDLE}[aria-label]`);
      }
      return;
    }
    const sheet = dom.closest(element, GROUP_SHEET);
    if (sheet !== null) {
      this.sheets.add(sheet);
      return;
    }
    // A group's name, or a machine group's name or open menu button (bb
    // added it, or changed it: a touch sheet titled by it,
    // `openMachineSheetName`).
    if (!this.groups && (dom.closest(element, SHEET_NAMERS) !== null || (deep && dom.querySelector(element, SHEET_NAMERS) !== null))) {
      this.groups = true;
    }
    if (deep) {
      if (dom.matches(element, "[aria-describedby]")) this.linked(element, null);
      for (const trigger of dom.querySelectorAll(element, "[aria-describedby]")) this.linked(trigger, null);
    }
    if (PROJECT_SETTINGS_PATH.test(this.path)) {
      const item = dom.closest(element, LIST_ITEM);
      if (item !== null) this.hints.set(item, `${SETTINGS_CONTROL} [aria-label]`);
    }
    if (pluginIdOfPath(this.path) !== null) {
      const heading =
        dom.closest(element, "h1") ??
        dom.maybe.previousElementSibling(dom.closest(element, "h1 + *")) ??
        (deep ? dom.querySelector(element, "h1") : null);
      const controls = heading == null ? null : pluginHeaderControls(heading);
      if (controls !== null) this.hints.set(controls, "[aria-label]");
      // A plugin's settings: the switch beside the heading names the plugin
      // by its id and says its name as the heading shows it (#246).
      const header = isPluginSettingsPath(this.path) ? dom.maybe.closest(heading, "header") : null;
      if (header != null) this.read(header, ':scope > button[role="switch"][aria-label]');
    }
    // A plugin's settings: the switch at the header's end tells whose the
    // heading is (`namesPlugin`): its heading is read again when bb adds
    // or removes it (#246).
    if (isPluginSettingsPath(this.path)) {
      const header = dom.closest(element, "header");
      const heading = dom.maybe.querySelector(header, "h1");
      if (heading != null && !dom.contains(heading, element)) this.texts.add(heading);
      if (header != null) this.read(header, ':scope > button[role="switch"][aria-label]');
    }
    // Something changed in a row whose hints read its name (an account's,
    // an MCP connection's, an automation's, a plugin's among its author's
    // or on its card in the catalog), or in the heading of the section
    // "More from this author", or in the heading of an automation's or a
    // skill's page: the hints there are read again (and what they hold, a
    // plugin's name a description now tells apart), whichever bb changed
    // first. A row holds a handful of hints.
    const item = namedItemOf(element);
    if (item !== null) this.hints.set(item.container, item.read);
    // The placeholder card of a skill bb forks: its hint says the name its
    // words for screen readers hold, which bb may write after it (#245).
    const status = dom.closest(element, '[role="status"]');
    if (status !== null && dom.closest(status, SKILLS) !== null) {
      if (dom.hasAttribute(status, "aria-label")) this.own.add(status);
      // Its words too: a name bb moved into the name's place is kept as written.
      const words = dom.firstElementChild(status);
      if (words !== null) this.texts.add(words);
    }
    // A marketplace's row in Settings → Plugin marketplaces, the banner's
    // row of a plugin that is not running, a row of a list sorted by
    // dragging: the hints of their controls read the name or the label the
    // row shows, which bb may write before or after them.
    // A marketplace's row is read again whole: its title is kept as
    // written only once its id stands beside it (`isMarketplaceTitle`).
    if (MARKETPLACES_PATH.test(this.path)) {
      const row = dom.closest(element, "li");
      if (row !== null) this.rows.add(row);
    }
    const banner = notRunningRowOf(element);
    if (banner !== null) this.read(banner, ":scope > button[aria-label]");
    this.changed.add(element);
    const section = dom.closest(element, AUTHOR_SECTION);
    if (section !== null && dom.maybe.contains(dom.firstElementChild(section), element) === true) this.hints.set(section, `${RESOURCE_ROW} [aria-label]`);
    const heading = dom.closest(element, "h1") ?? (deep ? dom.querySelector(element, "h1") : null);
    const controls = heading === null ? null : resourceHeaderControls(heading);
    if (controls !== null) this.hints.set(controls, "[aria-label]");
    // A skill's page: its badge beside the heading names the skill too (#245).
    const badge = heading?.closest(SKILLS) == null ? null : dom.nextElementSibling(heading);
    if (badge != null) this.read(badge, "[aria-label]");
  }

  /** `selector`'s hints in `container` are read again, besides what else is read there. */
  private read(container: Element, selector: string): void {
    const prior = this.hints.get(container);
    this.hints.set(container, prior === undefined || prior === selector ? selector : `${prior},${selector}`);
  }

  /**
   * bb removed `node` from `parent`: a sidebar group's header in it leaves
   * an open touch sheet without its name; a plugin's heading in it leaves
   * the header's menu without its name (its controls are found from
   * `parent`, the heading being gone).
   */
  removed(node: Node, parent: Node): void {
    if (!dom.isElement(node) || !dom.isElement(parent)) return;
    const element = node as Element;
    const from = parent as Element;
    // The whole group, its header, or the name out of its header (not a
    // thread's row: its title is a `span[title]` too).
    if (
      !this.groups &&
      (hasOrIs(element, PROJECT_GROUP_NAME) ||
        (dom.closest(from, PROJECT_GROUP) !== null && hasOrIs(element, GROUP_HEADER_PARTS)) ||
        (dom.closest(from, GROUP_LABEL) !== null && hasOrIs(element, "span[title]")))
    ) {
      this.groups = true;
    }
    if (pluginIdOfPath(this.path) !== null && hasOrIs(element, "h1")) {
      const controls = pluginHeaderControlsBeside(from);
      if (controls !== null) this.hints.set(controls, "[aria-label]");
      // A plugin's settings: its switch said the name the heading showed (#246).
      const header = isPluginSettingsPath(this.path) ? dom.closest(from, "header") : null;
      if (header !== null) this.read(header, ':scope > button[role="switch"][aria-label]');
    }
    // A skill's page lost its heading: the badge beside it said its name (#245).
    if (dom.closest(from, SKILLS) !== null && hasOrIs(element, "h1")) this.read(from, "span[aria-label]");
  }

  /** `trigger`'s `aria-describedby` changed (it was `before`), or bb added it. */
  linked(trigger: Node, before: string | null): void {
    // An element bb changed or added: it may be a form (`dom`).
    if (!dom.isElement(trigger)) return;
    const now = dom.attribute(trigger, "aria-describedby") ?? "";
    for (const id of `${now} ${before ?? ""}`.split(/\s+/)) {
      // The element named may be a form (`dom`).
      const named = id.length === 0 ? null : dom.getElementById(this.document, id);
      const content = named === null ? null : dom.closest(named, TOOLTIP_CONTENT);
      if (content != null) this.tooltips.add(content);
    }
  }
}

/**
 * What names an open touch sheet (`NamedPlaces.touched`): a project
 * group's name; a machine group's name and its open menu button
 * (`openMachineSheetName`).
 */
const MACHINE_SHEET_NAMERS = `${MACHINE_GROUP} [data-sidebar="group-label"] span[title],${MACHINE_GROUP} ${OPEN_MENU_TRIGGER}`;
const SHEET_NAMERS = `${PROJECT_GROUP_NAME},${MACHINE_SHEET_NAMERS}`;

/**
 * The item with a name that `element` is in, whose hints read that name
 * (`Translator.namePlace`): an automation's or an author's plugin's row
 * (`[data-resource-row]`), an MCP connection's row, an account's row, or a
 * plugin's card in the catalog; and what in it is read again (`read`): its
 * hints, and a card's name, which sits beside the card's button, not in it
 * (a third-party plugin's name a description now tells apart). `null`
 * elsewhere.
 */
function namedItemOf(element: Element): { readonly container: Element; readonly read: string } | null {
  // Anything bb changed: it may be a form (`dom`).
  const row =
    dom.closest(element, RESOURCE_ROW) ??
    dom.closest(element, `${MCP_GATEWAY} li`) ??
    accountRowOf(element) ??
    skillCardOf(element) ??
    machineTokenRowOf(element);
  if (row !== null) return { container: row, read: "[aria-label]" };
  const card = dom.closest(element, CATALOG_RESULTS) === null && dom.closest(element, ONBOARDING) === null ? null : catalogCardOf(element);
  return card === null ? null : { container: card, read: `[aria-label],${CATALOG_CARD_NAME}` };
}

/** The title of a row (`Xr`) in a settings list: the machine's name in a row of the "Machine tokens" list. */
const MACHINE_TOKEN_TITLE = ":scope > div:first-child > div:first-child > span:first-child";

/**
 * The machine's row of the Account Pooler's "Machine tokens" list that
 * holds `element` (`MACHINE_TOKEN_NAME_SELECTOR` is its title), whose
 * Rotate button names the machine (#320); `null` elsewhere.
 */
function machineTokenRowOf(element: Element): Element | null {
  const row = dom.closest(element, LIST_ITEM);
  const title = row === null ? null : dom.querySelector(row, MACHINE_TOKEN_TITLE);
  return row === null || title === null || !dom.matches(title, MACHINE_TOKEN_NAME_SELECTOR) ? null : row;
}

/** A sidebar group's header and the parts of it that hold its name (`PROJECT_GROUP_NAME`). */
const GROUP_LABEL = '[data-sidebar="group-label"]';
const GROUP_HEADER_PARTS = `[data-sidebar-sticky-group], ${GROUP_LABEL}`;

/** Whether `element` matches `selector` or holds an element that does. */
function hasOrIs(element: Element, selector: string): boolean {
  return dom.matches(element, selector) || dom.querySelector(element, selector) !== null;
}

/**
 * The controls of a plugin page's header (`pluginHeaderControls`) beside
 * `element`, the header or a part of its other half that lost its
 * heading: the last child of `element` or of the nearest of its ancestors
 * (up to four) whose last child holds buttons with hints and not `element`.
 */
function pluginHeaderControlsBeside(element: Element): Element | null {
  let header: Element | null = element;
  for (let depth = 0; header !== null && depth < 5; depth += 1, header = dom.parent(header)) {
    const last = dom.lastElementChild(header);
    if (last === null || dom.contains(last, element) || dom.querySelector(last, "button[aria-label]") === null) continue;
    return last;
  }
  return null;
}

/**
 * The project whose group opened `sheet`, a touch sheet of a sidebar
 * group: the id in its one menu item to the project's settings; `null`
 * without exactly one.
 */
function sheetProjectId(sheet: Element): string | null {
  const links = dom.querySelectorAll(sheet, SHEET_PROJECT_LINK);
  if (links.length !== 1) return null;
  const href = dom.attribute(links[0]!, "href") ?? "";
  return /\/settings\/projects\/([^/?#]+)\/?$/.exec(href)?.[1] ?? null;
}

/**
 * The names with their tag that bb 0.52 shows as `name` and the tag `tag`
 * on a plugin's page, as `hint` spells them: the parts of the hint that
 * start with the name and that bb's plugin-display-name reads as that name
 * and tag ("Notes [experimental]", "Notes[experimental]", "Notes [
 * experimental ]" beside the tag "Experimental").
 */
function taggedPluginNames(hint: string, name: string, tag: string): string[] {
  const found = new Set<string>();
  for (let at = hint.indexOf(name); at >= 0; at = hint.indexOf(name, at + 1)) {
    for (let end = hint.indexOf("]", at + name.length); end >= 0; end = hint.indexOf("]", end + 1)) {
      // bb trims the end of the name it reads: spaces after "]" belong to it.
      for (let stop = end + 1; ; stop += 1) {
        const written = hint.slice(at, stop);
        const split = splitPluginDisplayName(written);
        if (split !== null && split.name === name && split.tag === tag) found.add(written);
        if (stop >= hint.length || !/\s/.test(hint[stop]!)) break;
      }
    }
  }
  return [...found];
}

/**
 * bb 0.52's plugin-display-name: a plugin's display name that ends in a
 * tag in brackets ("Account Pooler [Experimental]") is the name and the
 * tag's label (`experimental` in any case reads "Experimental", another tag
 * as written); `null` for a name without a tag.
 */
function splitPluginDisplayName(display: string): { readonly name: string; readonly tag: string } | null {
  const trimmed = display.trimEnd();
  if (!trimmed.endsWith("]")) return null;
  const open = trimmed.lastIndexOf("[");
  if (open <= 0) return null;
  const inner = trimmed.slice(open + 1, -1).trim();
  if (inner.length === 0 || inner.length > 24 || inner.includes("[") || inner.includes("]")) return null;
  const name = trimmed.slice(0, open).trimEnd();
  if (name.length === 0) return null;
  return { name, tag: inner.toLowerCase() === "experimental" ? "Experimental" : inner };
}


/**
 * Whether `element` is the focusable wrapper bb puts around an
 * automation's switch that it turned off with a reason (bb 0.52
 * automations, `LifecycleSwitch`: a one-time automation that ran or
 * expired): a `span[tabindex]` around the switch alone, its hint the
 * switch's and the reason, "Disable <name>. Already ran. Edit to
 * reschedule.", which keyboard focus announces.
 */
function lifecycleWrapper(element: Element): boolean {
  return (
    dom.matches(element, "span[tabindex]") &&
    dom.childElementCount(element) === 1 &&
    dom.matches(dom.firstElementChild(element)!, 'button[role="switch"]')
  );
}

/**
 * The action slot (`[data-row-action]`) of an automation's row that holds
 * `element`, a control at the row's end: its parent, or, for a switch bb
 * turned off with a reason (a one-time automation that ran or expired), the
 * parent of the focusable span bb wraps it in for the reason's tooltip
 * (bb 0.52 automations, `LifecycleSwitch`). `null` for anything else.
 */
function automationRowAction(element: Element): Element | null {
  // The parent and theirs: either may be a form (`dom`).
  const parent = dom.parent(element);
  if (parent === null) return null;
  if (dom.matches(parent, "[data-row-action]")) return parent;
  const slot = dom.parent(parent);
  return dom.matches(parent, "span[tabindex]") && dom.matches(element, '[role="switch"]') && slot !== null && dom.matches(slot, "[data-row-action]")
    ? slot
    : null;
}

/**
 * The row of an account in the Account Pooler that holds `element`: the
 * element whose first child is the handle that reorders the account, the
 * row's button and menus its second (`accountRowName`). `null` elsewhere.
 */
function accountRowOf(element: Element): Element | null {
  if (dom.closest(element, ACCOUNT_POOL) === null) return null;
  for (let row: Element | null = element; row !== null; row = dom.parent(row)) {
    if (dom.children(row).length === 2 && dom.matches(dom.firstElementChild(row)!, SORT_HANDLE)) return row;
  }
  return null;
}

/**
 * The controls of the header of an automation's or a skill's page whose
 * heading is `heading` (`resourcePageName`): the header's last child, the
 * heading in its first. `null` for another `h1`.
 */
function resourceHeaderControls(heading: Element): Element | null {
  if (dom.closest(heading, `${AUTOMATIONS},${SKILLS}`) === null) return null;
  let header = dom.parent(heading);
  for (let depth = 0; header !== null && depth < 5; depth += 1, header = dom.parent(header)) {
    const first = dom.firstElementChild(header);
    const last = dom.lastElementChild(header);
    if (first !== last && first !== null && dom.contains(first, heading) && last !== null && dom.querySelector(last, 'button[aria-haspopup="menu"]') !== null) return last;
  }
  return null;
}

/**
 * The name `english` holds between the words of one of `forms` (the words
 * before it and after it), one line of up to `NAME_TEXT_LENGTH`; `null`
 * where no form holds it.
 */
function skillTextName(english: string, forms: readonly (readonly [string, string])[]): string | null {
  for (const [before, after] of forms) {
    if (english.length <= before.length + after.length || !english.startsWith(before) || !english.endsWith(after)) continue;
    const name = english.slice(before.length, english.length - after.length);
    return name.trim().length === 0 || LINE_BREAK.test(name) ? null : name;
  }
  return null;
}

/**
 * The id of the plugin whose card among the installed plugins is `card`
 * (`catalogCardOf`): bb 0.52 ToolsView names it in the card's wrapper,
 * `data-testid="plugin-row-<id>"`; `null` for any other card.
 */
function installedPluginId(card: Element): string | null {
  // Its parent as the prototypes have it: it may be a form (`dom`).
  const parent = dom.parent(card);
  const id = parent === null ? null : dom.attribute(parent, "data-testid");
  if (id === null || !id.startsWith(PLUGIN_ROW) || dom.firstElementChild(parent!) !== card) return null;
  const plugin = id.slice(PLUGIN_ROW.length);
  return plugin.length === 0 ? null : plugin;
}

/**
 * The card of the plugin catalog that holds `element` (`CATALOG_CARD_OPEN`,
 * `CATALOG_CARD_NAME`): the nearest of its ancestors, up to six, with the
 * card's button over it and a name; `null` outside a card.
 */
function catalogCardOf(element: Element): Element | null {
  let card = dom.parent(element);
  for (let depth = 0; card !== null && depth < 6; depth += 1, card = dom.parent(card)) {
    // The card's button is its first child: one look per ancestor.
    const button = dom.firstElementChild(card);
    if (button !== null && dom.matches(button, CATALOG_CARD_OPEN_SELF) && dom.querySelector(card, CATALOG_CARD_NAME) !== null) {
      return card;
    }
  }
  return null;
}

/**
 * Whether `node` is a plugin marketplace's display name in its row of
 * Settings → Plugin marketplaces (bb 0.52 SettingsView): the first text of
 * the row's title line, right before the marketplace's id in monospace,
 * the row (`li`) its details and then its controls. A name as written: the
 * hints of the row's controls hold it so (`Translator.marketplaceRowName`),
 * a badge beside it ("Official") is bb's.
 */
function isMarketplaceTitle(node: Node): boolean {
  if (dom.nodeType(node) !== Node.TEXT_NODE) return false;
  // Any text's parent and the two above it: any may be a form (`dom`).
  const title = dom.parent(node);
  const details = title === null ? null : dom.parent(title);
  const row = details === null ? null : dom.parent(details);
  if (title === null || details === null || row === null || dom.firstChild(title) !== node || dom.firstElementChild(details) !== title) return false;
  if (dom.localName(row) !== "li" || dom.children(row).length !== 2 || dom.firstElementChild(row) !== details) return false;
  const next = dom.nextSibling(node);
  if (next === null || !dom.isElement(next) || !dom.matches(next, MARKETPLACE_ID)) return false;
  return MARKETPLACES_PATH.test(dom.maybe.defaultView(dom.ownerDocument(node))?.location.pathname ?? "");
}

/**
 * The row of the banner of plugins that are not running that holds
 * `element` (`Translator.notRunningName`): a `li` of the banner's list,
 * among the installed plugins, the details first and the button last.
 * `null` elsewhere.
 */
function notRunningRowOf(element: Element): Element | null {
  // Anything bb changed: it may be a form (`dom`).
  const item = dom.closest(element, "section > ul > li");
  if (item === null || dom.children(item).length !== 2 || !dom.matches(dom.lastElementChild(item)!, "button")) return null;
  return dom.closest(item, CATALOG_RESULTS) === null ? null : item;
}

/**
 * The card of the skills registry that holds `element` (or is it): within
 * the skills plugin, the nearest of its ancestors, up to three, whose
 * first child is the empty button over the card and which has the corner
 * of the card's actions (`[data-row-action]`) as a child. `null` anywhere
 * else.
 */
function skillCardOf(element: Element): Element | null {
  let card: Element | null = element;
  for (let depth = 0; card !== null && depth < 4; depth += 1, card = dom.parent(card)) {
    const button = dom.firstElementChild(card);
    if (button === null || !dom.matches(button, CATALOG_CARD_OPEN_SELF)) continue;
    if (dom.querySelector(card, `:scope > ${ROW_ACTION}`) === null || dom.closest(card, SKILLS) === null) return null;
    return card;
  }
  return null;
}

/**
 * The controls of the header of a plugin's page (bb 0.52's ToolsView) whose
 * heading is `heading`: the header's last child, beside the part with the
 * heading, holding its buttons ("<plugin> actions"); `null` for another
 * `h1`, another layout, or off a plugin's page (`…/plugins/<id>`).
 */
function pluginHeaderControls(heading: Element): Element | null {
  const path = dom.defaultView(dom.ownerDocument(heading))?.location.pathname;
  if (path === undefined || pluginIdOfPath(path) === null || !dom.matches(heading, "h1")) return null;
  let header = dom.parent(heading);
  for (let depth = 0; header !== null && depth < 4; depth += 1, header = dom.parent(header)) {
    const first = dom.firstElementChild(header);
    const last = dom.lastElementChild(header);
    if (first === null || last === null || first === last || !dom.contains(first, heading)) continue;
    if (dom.contains(last, heading) || dom.querySelector(last, "button[aria-label]") === null) continue;
    return dom.querySelectorAll(header, "h1").length === 1 ? last : null;
  }
  return null;
}

/**
 * Whether `match`, found in `found.container`, is a row of an entry with
 * `trailingSibling` laid the one way such an entry may be: every piece but
 * the last in `smaller` (the child of the container the search came from),
 * the last, a fixed one, the only piece of the element right after
 * `smaller`, with nothing but whitespace between the two ("Sent to" in its
 * span, then the recipient's link), that element a mention (`MENTION`, the
 * recipient's thread) and its piece kept as written (`RowPiece.locked`), so
 * the row never takes a label, code, a name or a button. Any other row that
 * would take a value from outside `smaller` stays refused.
 */
function trailingSiblingRow(found: RowPieces, match: RowMatch, smaller: Element): boolean {
  if (match.entry.trailingSibling !== true || dom.parent(smaller) !== found.container) return false;
  const count = match.texts.length;
  const members = found.nodes.slice(match.start, match.start + count);
  if (count < 2 || members.length !== count || match.texts[count - 1] !== null) return false;
  if (found.pieces[match.start + count - 1]?.locked !== true) return false;
  if (!members.slice(0, -1).every((member) => dom.contains(smaller, member))) return false;
  let next: ChildNode | null = dom.nextSibling(smaller);
  while (next !== null && !dom.isElement(next)) {
    if (dom.isText(next) && next.data.trim().length > 0) return false;
    next = dom.nextSibling(next);
  }
  if (next === null) return false;
  const last = members[count - 1]!;
  // The next element may be a form (`dom`).
  if (!dom.matches(next as Element, MENTION)) return false;
  return dom.contains(next, last) && found.nodes.every((node) => node === last || !dom.contains(next, node));
}

/**
 * Whether `match`, found in `found.container`, keeps to the controls bb
 * renders there (`ROW_CONTROL`, #164): a translated piece inside one, below
 * the container, has every piece of the row in that control too. Two
 * buttons side by side (the Git panel's branches "New" and "branch") are
 * two labels, never one row; a value in a control of its own (a thread's
 * link, the recipient's mention after "Sent to") still completes the row
 * around it.
 */
function keepsToControls(found: RowPieces, match: RowMatch): boolean {
  const count = match.texts.length;
  const first = found.nodes[match.start]!;
  const last = found.nodes[match.start + count - 1]!;
  for (let index = 0; index < count; index += 1) {
    if (match.texts[index] === null) continue;
    for (let element = dom.parent(found.nodes[match.start + index]!); element !== null && element !== found.container; element = dom.parent(element)) {
      if (!dom.matches(element, ROW_CONTROL)) continue;
      // A control's nodes lie together in document order: holding the
      // first piece and the last, it holds every piece between them.
      if (!dom.contains(element, first) || !dom.contains(element, last)) return false;
      break;
    }
  }
  return true;
}

/**
 * Whether bb's change of `name` (`href` or `role`, its old value `old`)
 * may have made `element` a control (`ROW_CONTROL`) or one no longer: the
 * attribute counts for a control then and not now, or the other way
 * round. Each record is weighed against the attribute's value now, not
 * against the other attribute's old value: bb may change both in one
 * batch (a link that gets its address and the role "link" at once).
 */
function controlChanged(element: Element, name: "href" | "role", old: string | null): boolean {
  if (dom.localName(element) === "button") return false;
  if (name === "href") return dom.localName(element) === "a" && (old !== null) !== dom.hasAttribute(element, "href");
  const role = dom.attribute(element, "role");
  return (old !== null && CONTROL_ROLES.has(old)) !== (role !== null && CONTROL_ROLES.has(role));
}

/**
 * The title of the thread whose sidebar row's toggle (`THREAD_TOGGLE`) is
 * `element`: its hint "Expand <title> threads" or "Collapse <title> threads"
 * holds the title, which a template must put back whole. A title "3 child"
 * makes the same hint as the child threads card's "Collapse 3 child
 * threads", whose count template has more words than "Collapse {name}
 * threads" (#154). `null` for any other element (a group's toggle:
 * `personNamedGroup`), or where the row shows no title. The row's other
 * buttons ("Thread actions", "Archive") are bb's own whatever the title.
 */
function threadToggleTitle(element: Element): string | null {
  if (!dom.matches(element, THREAD_TOGGLE)) return null;
  // The selector holds the row's link right before the toggle's span.
  const title = threadTitle(dom.previousElementSibling(dom.parent(element)!)!);
  return title === null || title.trim().length === 0 ? null : title;
}

/**
 * The title of the thread whose row in the sidebar holds `link`, its link,
 * exactly as the row shows it: the `title` of bb's ThreadTitle in the same
 * row (a child thread's row has its own). `null` when the row shows none,
 * as while the title is being edited, or several that differ.
 */
function threadTitle(link: Element): string | null {
  const row = dom.closest(link, SIDEBAR_ROW);
  if (row === null) return null;
  let found: string | null = null;
  for (const title of dom.querySelectorAll(row, THREAD_TITLE)) {
    if (dom.closest(title, SIDEBAR_ROW) !== row) continue;
    const value = dom.attribute(title, "title");
    if (value === null) continue;
    if (found !== null && found !== value) return null;
    found = value;
  }
  return found;
}

/**
 * The name of the machine whose row holds `element`, and the element
 * showing it: in Settings → Machines the row's link ("Open <name>") and
 * menu button ("<name> actions") repeat it; in the concurrency limit's
 * settings the `aria-label` of the row's field ("<name> thread limit"),
 * while its placeholder ("Auto (4)") is bb's alone. `null` outside such a
 * row.
 */
function machineRowName(element: Element, attribute: string): { readonly name: string; readonly label: Element } | null {
  const row =
    dom.closest(element, MACHINE_ROW) ?? (attribute === "aria-label" ? dom.closest(element, CONCURRENCY_HOST_ROW_SELECTOR) : null);
  // The row may be a form (`dom`).
  const label = row === null ? null : dom.querySelector(row, MACHINE_NAME_SELECTOR);
  const name = dom.maybe.textContent(label) ?? "";
  return label == null || name.trim().length === 0 ? null : { name, label };
}

/**
 * Where the question whose answer field is `field` stands among the
 * questions of its card or plugin's form (`QUESTION_FORM_SELECTOR`): 1 for
 * the first, the pressed tab's place with several.
 */
function questionPosition(field: Element): number {
  const tabs = dom.maybe.querySelector(dom.closest(field, QUESTION_FORM_SELECTOR), "[data-question-tabs]");
  if (tabs == null) return 1;
  const pressed = [...dom.querySelectorAll(tabs, "button")].findIndex((tab) => tab.getAttribute("aria-pressed") === "true");
  return pressed < 0 ? 1 : pressed + 1;
}

/**
 * The child thread's card beside the prompt `prompt`
 * (`CHILD_PROMPT_SELECTOR`) that its panel shows; `null` for none.
 */
function childCard(prompt: Element): Element | null {
  return dom.maybe.querySelector(dom.closest(prompt, CHILD_PANEL_SELECTOR), CHILD_CARD_IN_PANEL) ?? null;
}

/** The kind of a child thread's card shown in line; `null` for a plugin's card. */
function childCardKind(card: Element): ChildCardKind | null {
  if (dom.matches(card, QUESTION_CARD_SELECTOR)) return "question";
  if (dom.matches(card, PLAN_REVIEW_CARD_SELECTOR)) return "plan";
  return dom.matches(card, APPROVAL_CARD_SELECTOR) ? approvalKind(card) : null;
}

/**
 * How many characters of its own a template's English has, its longest
 * spelling's without the placeholders (`wholeNameTemplate`): the more, the
 * more specific, as patterns.ts orders templates. 0 without a template.
 */
function templateWords(template: string | undefined): number {
  if (template === undefined) return 0;
  return Math.max(...template.split("|").map((spelling) => spelling.replace(/\{[a-z][a-z0-9]*\}/g, "").length));
}

/**
 * The readings of `text` with `word` as one value (`wholeNameTemplate`):
 * `text` with each place where `word` stands as a word (between spaces or
 * the ends, as `holdsWord` reads it) written as `by`, a place that overlaps
 * one taken before left as it is; where it stands at several places
 * (overlapping ones too), then `text` with each of them alone written as
 * `by`, in order, each built when the caller asks for it. None where it
 * stands nowhere.
 */
function* wordReadings(text: string, word: string, by: string): Generator<string> {
  // Every place, also one that overlaps the one before: a title "Collapse
  // Collapse" stands in "Collapse Collapse Collapse threads" from the first
  // word and from the second.
  const places: number[] = [];
  for (let at = text.indexOf(word); at !== -1 && word.length > 0; at = text.indexOf(word, at + 1)) {
    const end = at + word.length;
    const before = at === 0 || /\s/.test(text[at - 1]!);
    const after = end === text.length || /\s/.test(text[end]!);
    if (before && after) places.push(at);
  }
  const written = (at: readonly number[]) => {
    let out = "";
    let last = 0;
    for (const place of at) {
      out += text.slice(last, place) + by;
      last = place + word.length;
    }
    return out + text.slice(last);
  };
  if (places.length === 0) return;
  // Every place at once, from the first, skipping a place that overlaps one
  // taken; then each place alone, where there are several, one by one as
  // the caller asks for them.
  const apart: number[] = [];
  for (const place of places) {
    if (apart.length === 0 || place >= apart[apart.length - 1]! + word.length) apart.push(place);
  }
  const all = written(apart);
  yield all;
  if (places.length === 1) return;
  for (const place of places) {
    const reading = written([place]);
    if (reading !== all) yield reading;
  }
}

function holdsWord(text: string, word: string): boolean {
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) {
    const before = at === 0 || /\s/.test(text[at - 1]!);
    const end = at + word.length;
    const after = end === text.length || /\s/.test(text[end]!);
    if (before && after) return true;
  }
  return false;
}

/** Whether `hint` repeats the text of a name shown inside `element`. */
function repeatsName(element: Element, hint: string): boolean {
  for (const name of dom.querySelectorAll(element, UNCOLLECTED_SELECTOR)) {
    const text = normalizeKey(dom.textContent(name) ?? "");
    if (text.length > 0 && hint.includes(text)) return true;
  }
  return false;
}
