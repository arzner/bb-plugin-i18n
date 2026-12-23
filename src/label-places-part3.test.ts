// @vitest-environment jsdom
/**
 * #375, part 3, on bb 0.52.0's markup in every language: the last labels bb
 * builds around one free value, read only in their places of the table
 * (name-hints.ts `LABEL_PLACES`):
 *
 * - Tasks: the buttons of a folder's, a label's, a preset's, a thread's, an
 *   attachment's and a task's row that name it;
 * - Settings: a provider's menu, a variable's override button and value
 *   field, a project's set-up button on a machine, the dialog that adds a
 *   machine (a route, an address), the sidebar's settings button;
 * - the Plugins page: a shelf's link, a plugin's screenshots, its update
 *   button;
 * - Settings → Updates: a machine's failed provider CLIs, by name or count;
 * - a thread's info panel: an automation's next run;
 * - toasts: a sidebar slot's plugin that crashed, bb's update that failed;
 * - the composer's send button while a send is blocked, its hint and its
 *   tooltip (`tooltip`: a tooltip read in the place of its trigger);
 * - a diff's file header (Git, GitHub), the sidebar's plugin warning, the
 *   thread list's project icon, a list's folded search button, a phone's
 *   recent thread (the `thread` place).
 *
 * The same words anywhere else stay as written; a name that reads like bb's
 * words stays the name; a place is the place's only where bb's words beside
 * it tell it.
 */
import { afterEach, describe, expect, it } from "vitest";

import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { type NamePlace } from "./name-hints.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const byId = (id: string) => document.getElementById(id)!;
const hint = (id: string) => byId(id).getAttribute("aria-label");

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
};

/** Names that read like bb's words: a label, an exact entry with the place's words, another template's start or end. */
const NAMES: readonly string[] = ["Settings", "Machine", "from source", "Open workspace in QA", "README (empty)", "Install", "QA?"];
/** Values of one word (a key, an id) that read like bb's words. */
const IDS: readonly string[] = ["Settings", "QA-4", "API_KEY", "Install"];

/** A plugin's root or portal (index `$M`): bb names the plugin on it. */
const plugin = (id: string, markup: string) => `<div data-bb-plugin-root="" data-bb-plugin="${id}">${markup}</div>`;

/** Radix's tooltip in its portal, while open: its trigger names it in `aria-describedby`. */
const tooltip = (text: string, id = "radix-_r_9_") =>
  `<div data-radix-popper-content-wrapper=""><div data-side="top" data-state="delayed-open" id="tip-content">` +
  `<span id="tip-text">${escape(text)}</span><span role="tooltip" id="${id}" class="sr-only">${escape(text)}</span></div></div>`;

// Tasks (the `tasks` plugin, its app.js).

/** A folder's row in a project's settings (`k$`). */
const folderRow = (name: string) =>
  `<div class="flex items-center gap-2 px-3 py-2"><svg data-icon="Folder" class="size-3.5 shrink-0 text-muted-foreground"></svg>` +
  `<span class="flex-1 truncate text-sm">${escape(name)}</span>` +
  `<button type="button" role="combobox" id="parent" aria-label="${escape(`Parent of ${name}`)}" class="h-7 w-40 text-xs text-muted-foreground"><span>Top level</span></button>` +
  `<button type="button" id="rename" aria-label="${escape(`Rename folder ${name}`)}" class="size-6 text-muted-foreground"><svg data-icon="Edit"></svg></button>` +
  `<button type="button" id="delete" aria-label="${escape(`Delete folder ${name}`)}" class="size-6 text-muted-foreground hover:text-destructive"><svg data-icon="Trash2"></svg></button></div>`;

/** A label's row (the labels' card). */
const labelRow = (name: string) =>
  `<div class="group flex items-center gap-2"><span aria-hidden="true" class="size-2.5 shrink-0 rounded-full"></span>` +
  `<span class="flex-1 text-sm">${escape(name)}</span>` +
  `<button type="button" id="edit-label" aria-label="${escape(`Edit label ${name}`)}" class="size-6 text-muted-foreground opacity-0"><svg data-icon="Edit"></svg></button>` +
  `<button type="button" id="delete-label" aria-label="${escape(`Delete label ${name}`)}" class="size-6 text-muted-foreground opacity-0"><svg data-icon="Trash2"></svg></button></div>`;

/** A preset's row in the presets' table, and its button in the panel's list (`vi`). */
const presetRow = (name: string) =>
  `<table><tbody class="divide-y"><tr class="group"><td class="px-3 py-2"><span class="flex items-center gap-2"><svg data-icon="Bot" class="size-3.5"></svg>${escape(name)}</span></td>` +
  `<td class="px-3 py-2 text-muted-foreground">codex</td><td class="px-3 py-2"><span class="flex items-center justify-end gap-1 opacity-0">` +
  `<button type="button" id="edit-preset" aria-label="${escape(`Edit preset ${name}`)}" class="size-6"><svg data-icon="Edit"></svg></button>` +
  `<button type="button" id="delete-preset" aria-label="${escape(`Delete preset ${name}`)}" class="size-6"><svg data-icon="Trash2"></svg></button></span></td></tr></tbody></table>`;
const presetItem = (name: string) =>
  `<div class="space-y-px"><button type="button" id="preset-item" title="${escape(`Edit preset ${name}`)}" class="flex h-7 w-full items-center gap-2 rounded-md px-2">` +
  `<svg data-icon="Bot" class="size-3.5 shrink-0"></svg><span class="min-w-0 flex-1 truncate">${escape(name)}</span></button></div>`;

/** A thread attached to a task (`kz`). */
const threadRow = (title: string) =>
  `<div class="mb-2 flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2 shadow-2xs">` +
  `<span class="flex shrink-0 items-center gap-1.5 text-xs font-medium"><span class="size-1.5 rounded-full"></span>Working</span>` +
  `<div class="min-w-0 flex-1"><div class="truncate text-sm font-medium">${escape(title)}</div><div class="text-xs text-muted-foreground">Reviewer · attached 3m ago</div></div>` +
  `<button type="button" class="flex shrink-0 items-center gap-1 text-xs font-medium underline">Open thread<svg data-icon="ArrowUpRight"></svg></button>` +
  `<button type="button" id="detach" aria-label="${escape(`Detach ${title}`)}" title="Detach from task" class="shrink-0 rounded p-0.5"><svg data-icon="X"></svg></button></div>`;

/** The comment box's switch that notifies the agent that replied last (`iz`). */
const notifySwitch = (label: string) =>
  `<button type="button" role="switch" id="notify" aria-checked="false" aria-disabled="false" aria-label="${escape(label)}" class="mr-auto size-6.5 shrink-0"><svg data-icon="Bell"></svg></button>`;

/** An attached image (`ez`) and a pending upload's chip (`qs`). */
const attachment = (file: string) =>
  `<figure class="relative m-0 flex min-w-0 max-w-full flex-col"><button type="button" id="view" aria-label="${escape(`View ${file}`)}" title="${escape(file)}" class="block max-w-[211px] rounded-md">` +
  `<img src="data:image/png;base64,AA" alt="${escape(file)}" class="h-24 w-auto"></button>` +
  `<figcaption title="${escape(file)}" class="mt-0.5 w-0 min-w-full truncate px-1 text-center text-2xs">${escape(file)}</figcaption></figure>`;
const uploadChip = (file: string) =>
  `<span class="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs border-destructive/50" title="Upload failed">` +
  `<svg data-icon="File" class="size-3"></svg><span class="max-w-40 truncate">${escape(file)}</span><span class="text-2xs">12 KB</span>` +
  `<span class="sr-only">Upload failed</span><button type="button" id="retry-upload" aria-label="${escape(`Retry upload of ${file}`)}" class="font-medium underline">Retry</button>` +
  `<button type="button" aria-label="${escape(`Remove ${file}`)}"><svg data-icon="X"></svg></button></span>`;

/** A task's attachments (`Ty`): a file's row (its link: the name, bb's size) and an image's tile, each with its Remove button. */
const taskFile = (file: string, size = "12 KB") =>
  `<div class="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-sm shadow-2xs">` +
  `<a href="/api/attachments/1" download="${escape(file)}" class="flex min-w-0 items-center gap-2 rounded-sm">` +
  `<span class="flex size-6 shrink-0 items-center justify-center rounded-sm"><svg data-icon="File" class="size-3.5"></svg></span>` +
  `<span class="min-w-0"><span id="file-name" class="block max-w-48 truncate">${escape(file)}</span><span class="block text-2xs text-muted-foreground">${escape(size)}</span></span></a>` +
  `<button type="button" id="remove-file" aria-label="${escape(`Remove ${file}`)}" class="shrink-0 rounded p-0.5"><svg data-icon="X" class="size-3"></svg></button></div>`;
const taskImage = (file: string, size = "12 KB", shown = file) =>
  `<div class="group relative overflow-hidden rounded-md border border-border shadow-2xs">` +
  `<button type="button" id="image" class="block" title="${escape(`${file} · ${size}`)}"><img src="data:image/png;base64,AA" alt="${escape(file)}" class="block h-24 w-36 object-cover">` +
  `<span class="absolute inset-x-0 bottom-0 truncate px-1.5 py-0.5 text-left text-2xs opacity-0">${escape(shown)}</span></button>` +
  `<button type="button" id="remove-image" aria-label="${escape(`Remove ${file}`)}" class="absolute right-1 top-1 z-10 rounded-full p-0.5"><svg data-icon="X" class="size-3"></svg></button></div>`;
/** A comment's file (`QB`): a link, its hint the name and bb's size, both shown in it. */
const commentFile = (file: string, size = "12 KB", hintText = `${file} · ${size}`) =>
  `<a href="/api/attachments/2" download="${escape(file)}" id="comment-file" title="${escape(hintText)}" class="inline-flex min-w-0 max-w-60 items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs">` +
  `<span class="flex size-6 shrink-0 items-center justify-center rounded-sm"><svg data-icon="File" class="size-3.5"></svg></span>` +
  `<span class="min-w-0"><span class="block truncate">${escape(file)}</span><small class="block text-2xs text-muted-foreground">${escape(size)}</small></span></a>`;

/** A task's row in the list (`[data-task-key]`), and the task tab's button that opens it in the Tasks panel (`Hb`). */
const taskRow = (key: string, title: string) =>
  `<div data-task-key="${escape(key)}" class="relative grid w-full grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-2 border-b px-3.5 py-1.5">` +
  `<button type="button" id="open-task" aria-label="${escape(`Open ${key}: ${title}`)}" class="absolute inset-0 rounded-none"></button>` +
  `<button type="button" class="col-start-1 row-start-2" aria-label="Priority"></button>` +
  `<span title="${escape(key)}" class="col-start-2 row-start-2 min-w-0 truncate text-subtle-foreground">${escape(key)}</span>` +
  `<button type="button" class="col-start-1 row-start-1" aria-label="Status"></button>` +
  `<span class="col-start-2 col-span-2 row-start-1 min-w-0 truncate text-sm">${escape(title)}</span></div>`;
/** The task's card in a message (`Qd`, a message directive): its button with the key and the title, then `Hb`. */
const taskCard = (key: string, shown = key) =>
  `<div class="relative my-3 flex h-11 items-center gap-1 rounded-lg border px-2 shadow-sm"><button type="button" aria-label="${escape(`${key} — Fix, todo — open in side panel`)}" class="flex min-w-0 flex-1 items-center gap-2">` +
  `<span aria-hidden="true"><svg data-icon="Circle"></svg></span><span aria-hidden="true" class="shrink-0 font-mono text-xs text-muted-foreground">${escape(shown)}</span>` +
  `<span aria-hidden="true" class="min-w-0 flex-1 truncate text-sm font-medium">Fix</span></button>` +
  `<button type="button" id="card-open" aria-label="${escape(`Open ${key} in Tasks`)}" class="relative z-10 size-8 shrink-0"><svg data-icon="ArrowUpRight"></svg></button></div>`;
const taskTab = (key: string) =>
  `<div class="flex h-10 shrink-0 items-center gap-2 border-b pb-2"><div class="min-w-0 flex-1 truncate font-mono text-xs">${escape(key)}</div>` +
  `<button type="button" id="open-in-tasks" aria-label="${escape(`Open ${key} in Tasks`)}" class="relative z-10 size-8 shrink-0"><svg data-icon="ArrowUpRight"></svg></button></div>`;

// Settings.

/** Settings → Providers, a provider's row (SettingsView `ea`, settings-section `d`). */
const providerRow = (name: string) =>
  `<div class="flex items-center gap-3 py-2.5 text-sm first:pt-0 last:pb-0 group/provider-row">` +
  `<button type="button" aria-roledescription="sortable" aria-label="${escape(`Reorder ${name}`)}" class="-ml-2 w-7"></button>` +
  `<span class="flex size-5 shrink-0 items-center justify-center"><svg data-icon="Bot"></svg></span>` +
  `<span class="min-w-0 flex-1 truncate font-medium">${escape(name)}</span>` +
  `<button type="button" id="provider-menu" aria-haspopup="menu" aria-expanded="false" aria-label="${escape(`Actions for ${name}`)}" class="size-8 shrink-0"><svg data-icon="MoreHorizontal"></svg></button></div>`;

/** Settings → Projects, a global variable a project inherits (`Ce`) and a variable's row (`we`). */
const globalVariable = (name: string) =>
  `<div class="@container/variable space-y-2"><div class="grid grid-cols-[1fr_auto] gap-2">` +
  `<input aria-label="${escape(`Global variable ${name}`)}" value="${escape(name)}" readonly="">` +
  `<input aria-label="${escape(`Global value for ${name}`)}" value="••••••••" readonly="">` +
  `<button type="button" id="override" aria-label="${escape(`Override ${name}`)}" class="size-8 text-subtle-foreground"><svg data-icon="Edit"></svg></button></div>` +
  `<p class="text-xs"><span>Global</span>Inherited from <a href="/settings/projects">global variables</a>.</p></div>`;
const variableRow = (name: string, index = 1) =>
  `<div class="@container/variable space-y-2"><div class="grid gap-2">` +
  `<input id="key" aria-label="Variable name ${index}" placeholder="KEY" value="${escape(name)}">` +
  `<div class="relative min-w-0"><input id="value" aria-label="${escape(`Value for ${name || `variable ${index}`}`)}" type="password" placeholder="VALUE" value="">` +
  `<button type="button" id="show" aria-label="${escape(`Show ${name || "value"}`)}"><svg data-icon="Eye"></svg></button></div></div></div>`;

/** A project's settings page, a machine's row without a checkout (ProjectDetailSettingsView `Ie`). */
const projectMachine = (machine: string) =>
  `<div role="listitem" class="flex flex-col"><div class="flex items-start gap-3"><div class="min-w-0 flex-1"><span class="flex items-center gap-2">` +
  `<a href="/settings/machines/host-1" class="hover:underline">${escape(machine)}</a></span>` +
  `<p class="text-xs text-muted-foreground">Not set up on this machine</p></div>` +
  `<div data-settings-control=""><button type="button" id="set-up" aria-label="${escape(`Set up on ${machine}`)}" class="h-8">Set up</button></div></div></div>`;

/** The dialog that adds a machine: a route's row (AddMachineDialog `xe`) and an address with its copy button (`be`). */
const routeRow = (route: string) =>
  `<div role="listitem" aria-label="${escape(route)}" class="flex items-start"><div class="min-w-0 flex-1 space-y-1">` +
  `<div class="flex min-h-8 min-w-0 items-center gap-3"><div class="min-w-0 flex-1"><p class="text-sm text-foreground">${escape(route)}</p>` +
  `<p class="text-xs text-warning-text">Anyone on the network can use bb.</p></div>` +
  `<button type="button" id="add-route" aria-label="${escape(`Add ${route}`)}" class="h-8">Add</button></div></div></div>`;
const addressRow = (url: string) =>
  `<div class="flex min-w-0 flex-wrap gap-x-3 text-xs"><span class="flex min-w-0 items-center gap-1"><span class="truncate">${escape(url)}</span>` +
  `<button type="button" id="copy-address" aria-label="${escape(`Copy ${url}`)}" class="inline-flex size-5 shrink-0"><svg data-icon="Copy"></svg></button></span></div>`;

/** The sidebar's settings link in the list layout (index `zfe`, `Rue`: `ZG` as a link). */
const settingsLink = (keys: string) =>
  `<a href="/settings" id="sidebar-footer-settings" aria-label="${escape(`Settings (${keys})`)}" aria-keyshortcuts="Alt+S" data-state="delayed-open" aria-describedby="radix-_r_9_">` +
  `<svg data-icon="Settings"></svg><span>Settings</span></a>` +
  tooltip(`Settings (${keys})`);

/** The sidebar's settings button (index `Sfe`), and its tooltip while hovered. */
const settingsButton = (keys: string, open = true) =>
  `<button type="button" id="settings" aria-label="${escape(`Settings (${keys})`)}" aria-keyshortcuts="Meta+Comma" class="my-1"` +
  `${open ? ' data-state="delayed-open" aria-describedby="radix-_r_9_"' : ""}><svg data-icon="Settings" aria-hidden="true"></svg></button>` +
  (open ? tooltip(`Settings (${keys})`) : "");

// The Plugins page (ToolsView, resource-list).

/** A catalog shelf (resource-list `xt`) with its link to all its plugins (`Qo`). */
const shelf = (label: string) =>
  `<section class="@container/resource-shelf w-full max-w-full space-y-[var(--x)]">` +
  `<div class="flex min-w-0 items-end gap-[var(--x)] px-[var(--x)] text-xs"><div class="min-w-0 flex-1 space-y-[var(--x)]">` +
  `<div class="flex min-w-0 items-center gap-[var(--x)]"><svg data-icon="News01" class="size-4"></svg><h2 class="truncate">${escape(label)}</h2></div>` +
  `<div class="flex min-w-0 items-center gap-3"><p class="min-w-0 max-w-2xl text-xs">Plugins to try.</p></div></div>` +
  `<div class="shrink-0 text-xs text-muted-foreground"><a href="/extensions/plugins?shelf=x" id="view-all" aria-label="${escape(`View all ${label}`)}" class="underline underline-offset-4">View all</a></div></div>` +
  `<div class="px-[var(--x)]"><div data-plugin-shelf=""></div></div></section>`;

/** A plugin's screenshots (ToolsView `Va`, Embla's region). */
const screenshots = (plugin: string) =>
  `<div id="carousel" role="region" aria-roledescription="carousel" aria-label="${escape(`${plugin} screenshots`)}" class="relative w-full">` +
  `<div class="overflow-hidden"><div class="flex -ml-3 items-center"><div role="group" aria-roledescription="slide" class="basis-auto pl-3">` +
  `<button type="button" aria-label="${escape(`Open ${plugin} screenshot 1`)}"><img alt="${escape(`${plugin} screenshot 1`)}" src="data:image/png;base64,AA"></button></div></div></div></div>`;

/** bb's lightbox (plugin-sdk-thread-members `ct`, `st`): a plugin's screenshot loads without a referrer (ToolsView `fo`), a file's not. */
const lightbox = (title: string, screenshot: boolean) =>
  `<div role="dialog" aria-modal="true" aria-labelledby="lightbox-title" class="fixed inset-0">` +
  `<h2 id="lightbox-title" class="sr-only">${escape(title)}</h2>` +
  `<img src="data:image/png;base64,AA" alt="${escape(title)}"${screenshot ? ' referrerpolicy="no-referrer"' : ""} class="max-h-[82dvh]">` +
  `<button type="button" aria-label="Close"><svg data-icon="X"></svg></button></div>`;

/** A plugin's page, its Details section (resource-list `be`) with its update button (ToolsView `oc`). */
const detailsSection = (label: string, title = "Details") =>
  `<section class="space-y-3" data-resource-detail-section="definition"><div class="flex min-h-6 items-center justify-between gap-3">` +
  `<h2 class="text-sm font-medium text-foreground">${escape(title)}</h2><div class="flex shrink-0 items-center gap-0.5">` +
  `<button type="button" id="update-plugin" aria-label="${escape(label)}" class="h-6 px-2 text-xs"><svg data-icon="Download" class="size-3.5"></svg>Update</button></div></div></section>`;

// Settings → Updates (SettingsView `ss`, `No`).

const updatesMachine = (status: string) =>
  `<div data-updates-machine="failed"><div class="flex items-center gap-3"><span class="min-w-0 truncate font-medium">Studio</span>` +
  `<span class="flex min-w-0 flex-wrap items-baseline gap-x-2"><span id="status" class="min-w-0 text-xs break-words font-semibold text-destructive">${escape(status)}</span></span></div></div>`;

// A thread's info panel, the automations section (automations `Pg`, `Ul`; plugin-frontend `Kd`).

const automationRow = (state: string) =>
  plugin(
    "automations",
    `<section><h3>Automations</h3><ul><li class="group relative flex items-center"><span class="flex size-5 shrink-0"><svg data-icon="Calendar"></svg></span>` +
      `<span class="flex min-w-0 flex-1 items-center gap-1 pr-2"><button type="button" title="Nightly" class="min-w-0 truncate">Nightly</button></span>` +
      `<span id="next" class="shrink-0 text-2xs text-subtle-foreground tabular-nums">${escape(state)}</span></li></ul></section>`,
  );

/** A toast of bb's toaster (index `tae`): its title, its description, its action. */
const toast = (title: string, description: string | null, action: string | null) =>
  `<section aria-label="Notifications alt+T"><ol data-sonner-toaster=""><li data-sonner-toast="" data-type="error" data-index="0">` +
  `<div class="flex items-start gap-3"><div class="mt-0.5 flex size-4"><svg data-icon="CircleX"></svg></div><div class="min-w-0 flex-1">` +
  `<div class="flex min-w-0 items-center gap-2"><div class="min-w-0 w-full"><div id="toast-title" data-testid="app-toast-title" class="line-clamp-4 whitespace-pre-wrap text-sm font-medium leading-5">${escape(title)}</div></div></div>` +
  (description === null && action === null
    ? ""
    : `<div class="mt-0.5 flex min-w-0 flex-col items-start gap-2 text-xs leading-5 text-muted-foreground">` +
      (description === null
        ? ""
        : `<div class="min-w-0 w-full"><div id="toast-desc" data-testid="app-toast-description" class="line-clamp-4 whitespace-pre-wrap">${escape(description)}</div></div>`) +
      (action === null ? "" : `<div class="flex flex-wrap gap-2"><button type="button" class="h-auto shrink-0 px-0 py-0 text-xs underline">${escape(action)}</button></div>`) +
      `</div>`) +
  `</div><button type="button" aria-label="Dismiss notification" class="size-6"><svg data-icon="X"></svg></button></div></li></ol></section>`;

/**
 * The new thread's composer (root-compose `$s`, `ec`; bb's composer `VO`):
 * the environment picker in the footer, its provider's name in the compact
 * label, and the send button with the reason a send is blocked, wrapped in
 * the tooltip's trigger while disabled; the tooltip while it is open.
 */
const composer = (provider: string, reason: string, open = true, project = "bb") =>
  `<div data-app-composer="" data-app-composer-role="primary" data-promptbox-shell="" class="w-full">` +
  `<form data-promptbox=""><div data-promptbox-action-row=""><div data-promptbox-standard-actions=""><div data-promptbox-submit-group="">` +
  `<span data-promptbox-submit-disabled-reason="" id="send-wrap" class="inline-flex shrink-0"${open ? ' data-state="delayed-open" aria-describedby="radix-_r_9_"' : ""}>` +
  `<button data-promptbox-submit-action="" type="submit" id="send" aria-label="${escape(reason)}" disabled=""><svg data-icon="CornerDownLeft"></svg></button></span>` +
  `</div></div></div></form>` +
  `<div data-new-thread-footer="" class="mt-1 flex select-none items-center justify-between gap-2 px-3.5">` +
  `<div class="flex min-w-0 flex-1 items-center gap-1">` +
  `<button type="button" data-promptbox-project-control="" aria-label="Project: ${escape(project)}"><span class="min-w-0 truncate" data-promptbox-full-label="">${escape(project)}</span>` +
  `<span class="min-w-0 truncate" data-promptbox-compact-label="">${escape(project)}</span></button>` +
  `<button type="button" id="environment" aria-label="Environment" data-promptbox-shrinkable-control="">` +
  `<span class="flex items-center"><svg data-icon="Cloud"></svg><span class="min-w-0 truncate" data-promptbox-full-label="">${escape(provider)}</span>` +
  `<span class="min-w-0 truncate" id="provider" data-promptbox-compact-label="" data-promptbox-hide-tiny="">${escape(provider)}</span></span><svg data-icon="ChevronDown"></svg></button></div></div>` +
  `</div>` +
  (open ? tooltip(reason) : "");

/** A file's header in the Git plugin's diff (bb--git `to`): its "Viewed" checkbox. */
const gitFile = (label: string, word = "Viewed") =>
  plugin(
    "bb--git",
    `<div class="overflow-clip rounded-lg border"><div class="-mt-px border-t"><div class="flex items-center gap-2"><span class="truncate font-mono">${escape(label)}</span>` +
      `<label class="ml-1 flex shrink-0 cursor-pointer items-center gap-1.5 border-l pl-3 text-xs"><button type="button" role="checkbox" id="viewed" aria-checked="false" aria-label="${escape(`Viewed ${label}`)}"></button>` +
      `<span>${escape(word)}</span></label></div></div></div>`,
  );

/** A file of a pull request in the GitHub plugin (github `Ao`): its toggle and its path. */
const githubFile = (path: string, open = true) =>
  plugin(
    "github",
    `<div class="overflow-hidden rounded-lg border"><div class="relative flex w-full select-none items-center gap-2 px-3 py-2">` +
      `<button type="button" id="toggle" class="shrink-0 text-xs" aria-label="${escape(`${open ? "Collapse" : "Expand"} ${path} diff`)}" aria-expanded="${open}">${open ? "\u25BE" : "\u25B8"}</button>` +
      `<span class="min-w-0 flex-1 truncate font-mono text-xs text-foreground">${escape(path)}</span><span class="shrink-0 text-xs">+3</span></div></div>`,
  );

/** The sidebar's warning of a plugin that is not running (index `Uue`), and its tooltip. */
const pluginWarning = (label: string, open = true) =>
  `<li class="shrink-0"><a href="/extensions/plugins" id="warning" data-testid="sidebar-plugin-attention-glyph" aria-label="${escape(label)}"` +
  `${open ? ' data-state="delayed-open" aria-describedby="radix-_r_9_"' : ""}><svg data-icon="AlertTriangle"></svg><span id="warning-text" class="sr-only">${escape(label)}</span></a></li>` +
  (open ? tooltip(label) : "");

/** The thread list's icon of a thread from another project (thread-list `dC`), and its tooltip. */
const crossProject = (label: string, open = true) =>
  `<span data-sidebar-thread-cross-project="" role="img" id="cross" aria-label="${escape(label)}"${open ? ' data-state="delayed-open" aria-describedby="radix-_r_9_"' : ""} class="relative flex size-5">` +
  `<svg data-icon="FolderExport"></svg></span>` +
  (open ? tooltip(label) : "");

/** A list's folded search button (resource-list `K`) and its tooltip with the query. */
const searchButton = (label: string, query: string, toolbar = true) =>
  `<div${toolbar ? ' data-resource-toolbar=""' : ""}><form role="search" aria-label="${escape(label)}" class="flex items-center gap-2">` +
  `<button type="button" id="search" aria-label="${escape(label)}" data-state="delayed-open" aria-describedby="radix-_r_9_" class="h-8 shrink-0 rounded-md size-8 p-0">` +
  `<svg data-icon="Search" class="size-4"></svg></button></form></div>` +
  tooltip(query.length > 0 ? `Search: ${query}` : label);

/** A recent thread on a phone's home screen (root-compose `Ll` in `Rl`'s section). */
const recentThread = (title: string, status: string | null) =>
  `<section data-root-compose-mobile-recents="" aria-labelledby="root-compose-mobile-recents" class="md:hidden">` +
  `<div class="sticky top-0"><h2 id="root-compose-mobile-recents">Recent</h2></div><div class="flex select-none items-center gap-2.5 rounded-md pr-2">` +
  `<a href="/projects/p/threads/t" id="recent" aria-label="${escape(`Open ${title}${status === null ? "" : ` — ${status}`}`)}" class="flex min-w-0 flex-1 items-center gap-2.5">` +
  `<span class="min-w-0 flex-1 space-y-0.5"><span class="flex min-w-0 items-center gap-1.5"><span class="bb-thread-title font-medium">${escape(title)}</span></span>` +
  `<span class="flex min-w-0 items-center gap-1.5 leading-4 text-muted-foreground" title="bb"><span class="min-w-0 truncate">bb</span></span></span></a></div></section>`;

/** Settings → File openers (PluginChoiceSettings `be`; settings-section `l`, `m`): a choice's label for some extensions. */
const fileOpeners = (label: string, description = "Automatically use matching plugins, or choose a viewer for each file type. Right-click a file link for a one-off choice.") =>
  `<section data-settings-anchor="File openers" class="@container/settings scroll-mt-4 space-y-3">` +
  `<div class="flex flex-col gap-3"><div class="min-w-0"><h2 class="min-w-0 text-sm font-semibold text-foreground">File openers</h2>` +
  `<p id="openers-desc" class="text-xs leading-snug text-subtle-foreground/75 mt-0.5">${escape(description)}</p></div></div>` +
  `<div class="rounded-lg border"><div class="space-y-5"><div class="flex flex-col gap-2.5"><div class="min-w-0 flex-1">` +
  `<div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1"><p id="opener" class="min-w-0 text-sm font-normal text-foreground">${escape(label)}</p></div></div>` +
  `<div class="w-full min-w-0"><button type="button" aria-label="${escape(label)}"><span class="min-w-0 truncate">Automatic</span></button></div></div></div></div></section>`;

// Rank D (MCP gateway, bb harness, the checkout picker, PDF, ACP, storage retention, bb connect).

/** A plugin form's field header (mcp-gateway `Zr`, also the Claude Code and Codex settings). */
const formField = (id: string, title: string) =>
  plugin(
    id,
    `<div class="min-w-0 space-y-2"><div class="flex items-center gap-2"><label id="f-label" for="f" class="text-sm font-semibold">${escape(title)}</label>` +
      `<span class="text-xs text-muted-foreground">Optional</span><button type="button" id="clear" aria-label="${escape(`Clear ${title}`)}" class="ml-auto h-6 px-2">Clear</button></div>` +
      `<input id="f" value="x"></div>`,
  );

/** The MCP gateway: a connection's switch in a thread (`ld`), a tool's row (`Yc`), a sign-in's prompt. */
const mcpSwitch = (name: string) =>
  plugin("bb--mcp-gateway", `<li><span><span class="text-foreground">${escape(name)}</span></span><span class="relative z-10 flex shrink-0 items-center gap-1.5">` +
    `<button type="button" role="switch" id="mcp-switch" aria-checked="true" aria-label="${escape(`${name} in this thread`)}"></button></span></li>`);
const mcpTool = (tool: string, shown = tool) =>
  plugin("bb--mcp-gateway", `<div role="list"><div role="listitem" class="flex items-center gap-3 py-2.5"><div class="min-w-0 flex-1">` +
    `<p class="truncate font-mono text-sm text-foreground">${escape(shown)}</p><p class="truncate text-xs">Reads issues.</p></div>` +
    `<button type="button" role="switch" id="tool-switch" aria-checked="true" aria-label="${escape(`${tool} on for agents`)}"></button></div></div>`);
const mcpSignIn = (name: string, heading = `${name} needs more access`) =>
  plugin("bb--mcp-gateway", `<div class="space-y-3 text-sm"><div class="flex items-center gap-2 text-xs"><span class="flex size-5">${escape(name.charAt(0))}</span>` +
    `<span class="truncate">${escape(name)}</span><span class="truncate font-mono">https://mcp.example.com</span></div>` +
    `<div class="space-y-1"><p id="sign-in" class="font-medium text-foreground">${escape(heading)}</p><p class="text-muted-foreground">bb keeps the token; the agent never sees it.</p></div></div>`);

/** The MCP gateway's approval card (`oi`): title, rows, the audience's options, the footer. */
const mcpCard = (title: string, approve: string, rows: readonly (readonly [string, string, string | null])[], option: string | null = null) =>
  plugin(
    "bb--mcp-gateway",
    `<section id="card" class="@container/approval flex min-w-0 flex-col gap-3" aria-label="${escape(title)}"><h3 id="card-title" class="text-sm font-semibold">${escape(title)}</h3>` +
      `<dl class="grid gap-x-6">` +
      rows
        .map(
          ([label, value, detail], index) =>
            `<div class="contents"><dt id="dt-${index}" class="text-muted-foreground">${escape(label)}</dt><dd class="min-w-0"><span id="value-${index}" class="text-foreground">${escape(value)}</span>` +
            (detail === null ? "" : `<span id="detail-${index}" class="block text-xs text-muted-foreground">${escape(detail)}</span>`) +
            `</dd></div>`,
        )
        .join("") +
      (option === null
        ? ""
        : `<div class="contents"><dt class="text-muted-foreground">Projects</dt><dd><div role="radiogroup"><div class="flex items-center gap-2"><button role="radio" id="mcp-approval-1-projects-project"></button>` +
          `<label id="option" for="mcp-approval-1-projects-project" class="text-sm font-normal">${escape(option)}</label></div></div></dd></div>`) +
      `</dl><p class="text-xs">Codex asked for this. It says: <q class="text-foreground">This project (phase two) needs it.</q></p>` +
      `<div class="flex flex-wrap items-center justify-end gap-2"><button type="button">Decline</button><button type="button">${escape(approve)}</button></div></section>`,
  );
/** Its form of keys (`ri`, `At`): the keys' labels shown with several, for screen readers with one. */
const mcpKeys = (title: string, fields: number) =>
  plugin(
    "bb--mcp-gateway",
    `<form id="keys" class="flex min-w-0 flex-col gap-3" aria-label="${escape(title)}"><div class="space-y-0.5"><h3 id="keys-title" class="text-sm font-semibold">${escape(title)}</h3>` +
      `<p class="text-xs">It goes to mcp.example.com only; the agent never sees it.</p></div>` +
      Array.from({ length: fields }, (_, index) =>
        `<div class="min-w-0 space-y-1.5"><label for="mcp-secret-1-K${index}" class="${fields === 1 ? "sr-only" : "font-mono text-xs font-semibold"}">K${index}</label>` +
        `<div class="relative"><input id="mcp-secret-1-K${index}" type="password"></div></div>`,
      ).join("") +
      `</form>`,
  );

/** bb harness's sign-ins (`Ae` rows): a provider's or an account's row with its control, its forms. */
const harnessRow = (title: string, meta: string | null, buttons: readonly string[], form = "") =>
  plugin(
    "bb--harness",
    `<div role="list"><div role="listitem" class="text-sm py-2.5"><div class="grid items-center gap-x-3"><div class="min-w-0 break-words">` +
      `<span id="harness-title" class="text-foreground font-medium">${escape(title)}</span>` +
      (meta === null ? "" : `<span class="text-xs text-subtle-foreground"><span aria-hidden="true">·</span> <span class="whitespace-nowrap">${escape(meta)}</span></span>`) +
      `</div><div data-settings-control="" class="flex items-center gap-2"><div class="flex gap-2">` +
      buttons.map((label, index) => `<button type="button" id="harness-${index}" aria-label="${escape(label)}">Sign in</button>`).join("") +
      `</div></div></div>${form}</div></div>`,
  );
const harnessForms = (provider: string, account: string) =>
  `<form class="space-y-2 pt-2"><div class="flex max-w-md items-center gap-2"><input id="key-field" type="password" placeholder="API key" aria-label="${escape(`${provider} API key`)}"><button type="submit">Save</button></div></form>` +
  `<form class="space-y-2 pt-2"><div class="flex max-w-md items-center gap-2"><input id="name-field" placeholder="Work, Personal…" aria-label="${escape(`Name of ${account}`)}"><button type="submit">Save</button></div></form>`;

/** The checkout picker's row that uses the branch typed (environment-project-checkout `Q`, `q`). */
const useBranch = (branch: string, value = "use-query") =>
  `<div role="listbox"><button type="button" id="use-branch" data-branch-picker-row="" data-value="${value}" title="${escape(`Use ${branch}`)}">` +
  `<span><svg data-icon="GitMerge"></svg></span><span id="use-text" class="min-w-0 whitespace-normal break-words flex-1">${escape(`Use ${branch}`)}</span><span><svg data-icon="Check"></svg></span></button></div>`;

/** The PDF viewer (pdf-preview `Y`) while it renders. */
const pdfRendering = (file: string) =>
  plugin("pdf-preview", `<div class="relative h-full min-h-0"><div id="pdf-status" class="absolute inset-0 z-10 flex items-center" role="status" aria-label="${escape(`Rendering ${file}`)}">` +
    `<span data-icon-root=""><svg data-icon="Spinner"></svg></span>Rendering PDF…</div><iframe title="${escape(file)}"></iframe></div>`);

/** The ACP registry's agent (provider-acp `yt`): its description and its command. */
const acpAgent = (command: string) =>
  plugin("provider-acp", `<div role="listitem"><div class="mt-0.5 text-xs"><span class="block">An agent.</span><span id="runs" class="block break-all">${escape(`Runs ${command}`)}</span></div></div>`);

/** Storage retention's row of a BB development instance (`nl`): a thread's title (`ta`) or the folder's name. */
const storageRow = (name: string, thread: boolean) =>
  plugin(
    "bb--storage-retention",
    `<div class="flex items-start justify-between gap-3"><button type="button" role="checkbox" id="storage-select" aria-checked="false" aria-label="${escape(`Select ${name}`)}" class="mt-0.5"></button>` +
      `<div class="min-w-0 flex-1 space-y-1">` +
      (thread
        ? `<button class="group min-w-0 break-words text-left text-sm font-normal" title="${escape(name)}"><span class="group-hover:underline">${escape(name)}</span> <span class="inline-block">archived</span></button>`
        : `<p class="truncate text-sm">${escape(name)}</p>`) +
      `</div><div class="flex h-5 shrink-0 items-center gap-2"><span class="text-xs">12 MB</span>` +
      `<button type="button" id="storage-menu" aria-haspopup="menu" aria-label="${escape(`Actions for ${name}`)}" class="-my-1.5 size-7"><svg data-icon="MoreHorizontal"></svg></button></div></div>`,
  );

/** bb connect's group of a machine's shared ports (`zn`). */
const sharedPorts = (host: string, count: number, shownCount = count) =>
  plugin("connect", `<div class="space-y-1"><div class="flex items-center gap-2"><button type="button" id="ports" aria-label="${escape(`${host}, ${count} shared ports`)}" aria-expanded="true" class="flex min-w-0 flex-1 items-center gap-1.5">` +
    `<svg data-icon="ChevronDown"></svg><span class="size-2 rounded-full"></span><span class="min-w-0 truncate text-xs font-medium text-foreground">${escape(host)}</span>` +
    `<span class="text-xs text-muted-foreground">${shownCount}</span></button></div></div>`);

describe.each(REGISTRY)("labels of part 3 in their places in %s (#375)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  const hints = nameHintsFor(locale)!;
  const translate = (english: string) => translateValue(dictionary, english, templates);

  function start(markup: string, user?: Readonly<Record<string, string>>) {
    translator?.stop();
    translator = null;
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary: dictionaryFor(locale, user),
      templates,
      nameHints: hints,
      context: contextFor(locale, user),
      rows: rowsFor(locale, user),
      userEntries: user ?? null,
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  /** The place's entry around `names`, each name whole. */
  function expectPlaced(output: string | null, place: NamePlace, english: string, names: string | readonly string[]) {
    const expected = hints.translate(place, english, names);
    expect(expected, english).not.toBeNull();
    expect(output, english).toBe(expected);
    for (const name of typeof names === "string" ? [names] : names) expect(output, english).toContain(name);
  }

  describe("Tasks", () => {
    it.each(NAMES)("reads a folder's, a label's and a preset's buttons around the name %j its row shows", (name) => {
      start(plugin("tasks", folderRow(name) + labelRow(name) + presetRow(name) + presetItem(name)));
      expectPlaced(hint("parent"), "tasks", `Parent of ${name}`, name);
      expectPlaced(hint("rename"), "tasks", `Rename folder ${name}`, name);
      expectPlaced(hint("delete"), "tasks", `Delete folder ${name}`, name);
      expectPlaced(hint("edit-label"), "tasks", `Edit label ${name}`, name);
      expectPlaced(hint("delete-label"), "tasks", `Delete label ${name}`, name);
      expectPlaced(hint("edit-preset"), "tasks", `Edit preset ${name}`, name);
      expectPlaced(hint("delete-preset"), "tasks", `Delete preset ${name}`, name);
      expectPlaced(byId("preset-item").getAttribute("title"), "tasks", `Edit preset ${name}`, name);
    });

    it.each(NAMES)("reads a thread's, an attachment's and the notify switch's buttons around %j", (name) => {
      start(plugin("tasks", threadRow(name) + notifySwitch(`Notify ${name}`) + attachment(name) + uploadChip(name)));
      expectPlaced(hint("detach"), "tasks", `Detach ${name}`, name);
      expectPlaced(hint("notify"), "tasks", `Notify ${name}`, name);
      expectPlaced(hint("view"), "tasks", `View ${name}`, name);
      expectPlaced(hint("retry-upload"), "tasks", `Retry upload of ${name}`, name);
    });

    it.each(NAMES)("reads the Remove buttons of a task's file, image and upload around %j, the name whole (#445)", (name) => {
      start(plugin("tasks", taskFile(name) + taskImage(name) + uploadChip(name).replace('<button type="button" aria-label', '<button type="button" id="remove-upload" aria-label')));
      expectPlaced(hint("remove-file"), "tasks", `Remove ${name}`, name);
      expectPlaced(hint("remove-image"), "tasks", `Remove ${name}`, name);
      expectPlaced(hint("remove-upload"), "tasks", `Remove ${name}`, name);
      // The name itself, shown, stays as written.
      expect(byId("file-name").textContent).toBe(name);
    });

    it.each(NAMES)("reads the hint \"<file> · <size>\" of a comment's file and a task's image around %j, the size in the language's words (#445)", (name) => {
      for (const [size, number, unit] of [["12 KB", "12", "KB"], ["1.5 MB", "1.5", "MB"]] as const) {
        start(plugin("tasks", commentFile(name, size) + taskImage(name, size)));
        expectPlaced(byId("comment-file").getAttribute("title"), "attachment-size", `${name} · ${size}`, [name, number]);
        expectPlaced(byId("image").getAttribute("title"), "attachment-size", `${name} · ${size}`, [name, number]);
        // The size as the language's template writes it alone.
        expect(byId("comment-file").getAttribute("title")!.endsWith(translate(`${number} ${unit}`) ?? `${number} ${unit}`)).toBe(true);
      }
    });

    it("leaves a hint whose name or size the file does not show, a size under a kilobyte, and the same markup outside Tasks (#445)", () => {
      // The hint names another file than the link shows.
      start(plugin("tasks", commentFile("a.pdf", "12 KB", "b.pdf · 12 KB")));
      expect(byId("comment-file").getAttribute("title")).toBe("b.pdf · 12 KB");
      // The size the hint holds is not the one shown.
      start(plugin("tasks", commentFile("a.pdf", "12 KB", "a.pdf · 13 KB")));
      expect(byId("comment-file").getAttribute("title")).toBe("a.pdf · 13 KB");
      // The same number in another unit than the link shows.
      start(plugin("tasks", commentFile("a.pdf", "12 KB", "a.pdf · 12 MB")));
      expect(byId("comment-file").getAttribute("title")).toBe("a.pdf · 12 MB");
      start(plugin("tasks", commentFile("a.pdf", "12 MB", "a.pdf · 12 KB")));
      expect(byId("comment-file").getAttribute("title")).toBe("a.pdf · 12 KB");
      // An image's tile that shows another name.
      start(plugin("tasks", taskImage("a.png", "12 KB", "b.png")));
      expect(byId("image").getAttribute("title")).toBe("a.png · 12 KB");
      // bytes: one letter of bb's, no entry.
      start(plugin("tasks", commentFile("a.pdf", "12 B")));
      expect(byId("comment-file").getAttribute("title")).toBe("a.pdf · 12 B");
      // Not a size: the hint stays as written.
      start(plugin("tasks", taskImage("a.png", "many KB")));
      expect(byId("image").getAttribute("title")).toBe("a.png · many KB");
      // Outside the Tasks plugin's root no place reads them.
      start(taskFile("Settings") + commentFile("Settings"));
      expect(hint("remove-file")).toBe(translate("Remove Settings") ?? "Remove Settings");
      expect(hint("remove-file")).not.toBe(hints.translate("tasks", "Remove Settings", "Settings"));
      expect(byId("comment-file").getAttribute("title")).toBe(translate("Settings · 12 KB") ?? "Settings · 12 KB");
      // A Remove button whose row shows another name.
      start(plugin("tasks", taskFile("a.pdf").replace(/(id="file-name"[^>]*>)a\.pdf/, "$1b.pdf")));
      expect(hint("remove-file")).toBe("Remove a.pdf");
    });

    it("leaves an image's button whose caption names another, and a task's card in a message's protected Markdown", () => {
      start(plugin("tasks", attachment("a.png").replace(/(<figcaption[^>]*>)a\.png/, "$1b.png")));
      expect(hint("view")).toBe(translate("View a.png") ?? "View a.png");
      expect(hint("view")).not.toBe(hints.translate("tasks", "View a.png", "a.png"));
      // A message directive's card (`Qd`): message content, never read.
      start(`<div data-markdown-preview="">${plugin("tasks", taskCard("QA-4"))}</div>`);
      expect(hint("card-open")).toBe("Open QA-4 in Tasks");
      start(plugin("tasks", taskTab("QA-4").replace(">QA-4</div>", ">QA-5</div>")));
      expect(hint("open-in-tasks")).toBe("Open QA-4 in Tasks");
    });

    it.each(IDS)("reads a task's row and the task tab's button around the key %j", (key) => {
      for (const title of NAMES) {
        start(plugin("tasks", taskRow(key, title) + taskTab(key)));
        expectPlaced(hint("open-task"), "tasks", `Open ${key}: ${title}`, [key, title]);
        expectPlaced(hint("open-in-tasks"), "tasks", `Open ${key} in Tasks`, key);
      }
    });

    it("reads a task's title that holds a colon, another key and \" in Tasks\" as the title", () => {
      for (const title of ["Follow up on GH-1 in Tasks", "Fix: follow up on GH-1 in Tasks"]) {
        start(plugin("tasks", taskRow("QA-2", title)));
        expectPlaced(hint("open-task"), "tasks", `Open QA-2: ${title}`, ["QA-2", title]);
      }
    });

    it("reads a preset's button again as its name changes, its English back where the row shows another", async () => {
      start(plugin("tasks", presetItem("Reviewer")));
      expectPlaced(byId("preset-item").getAttribute("title"), "tasks", "Edit preset Reviewer", "Reviewer");
      byId("preset-item").querySelector("span")!.textContent = "Writer";
      await settle();
      expect(byId("preset-item").getAttribute("title")).toBe("Edit preset Reviewer");
      byId("preset-item").setAttribute("title", "Edit preset Writer");
      await settle();
      expectPlaced(byId("preset-item").getAttribute("title"), "tasks", "Edit preset Writer", "Writer");
    });

    it("leaves a button whose row shows another name, and the same words outside Tasks", () => {
      start(
        plugin("tasks", folderRow("src").replace(">src</span>", ">build</span>") + threadRow("Fix the login").replace(">Fix the login</div>", ">Other</div>")) +
          folderRow("src") +
          threadRow("Fix the login") +
          notifySwitch("Notify the user") +
          taskTab("QA-4") +
          `<p id="free">Delete folder build</p>`,
      );
      const [inTasks, outside] = document.querySelectorAll<HTMLElement>('[aria-label="Delete folder src"], [id="delete"]');
      expect(inTasks!.getAttribute("aria-label")).toBe("Delete folder src");
      expect(outside!.getAttribute("aria-label")).toBe("Delete folder src");
      for (const button of document.querySelectorAll("[id=detach]")) expect(button.getAttribute("aria-label")).toBe("Detach Fix the login");
      expect(hint("notify")).toBe("Notify the user");
      expect(hint("open-in-tasks")).toBe("Open QA-4 in Tasks");
      expect(byId("free").textContent).toBe("Delete folder build");
    });

    it("keeps bb's own words in the notify switch, a key with a space English", () => {
      start(plugin("tasks", notifySwitch("No prior agent reply to notify") + taskTab("QA 4")));
      expect(hint("notify")).toBe(translate("No prior agent reply to notify") ?? "No prior agent reply to notify");
      expect(hint("open-in-tasks")).toBe("Open QA 4 in Tasks");
    });
  });

  describe("Settings", () => {
    it.each(NAMES)("reads a provider's menu, a project's set-up button and the route's buttons around %j", (name) => {
      start(providerRow(name) + projectMachine(name) + routeRow(name) + addressRow(name));
      expectPlaced(hint("provider-menu"), "provider-row", `Actions for ${name}`, name);
      expectPlaced(hint("set-up"), "project-machine", `Set up on ${name}`, name);
      expectPlaced(hint("add-route"), "machine-route", `Add ${name}`, name);
      expectPlaced(hint("copy-address"), "machine-route", `Copy ${name}`, name);
    });

    it("leaves them where the row shows another name, and the same words elsewhere", () => {
      start(
        providerRow("Codex").replace(">Codex</span>", ">Claude</span>") +
          projectMachine("Studio").replace(">Studio</a>", ">Atlas</a>") +
          `<button type="button" id="free-menu" aria-haspopup="menu" aria-label="Actions for the next sprint"></button>` +
          `<button type="button" id="free-copy" aria-label="Copy the config"></button>`,
      );
      expect(hint("provider-menu")).toBe("Actions for Codex");
      expect(hint("set-up")).toBe("Set up on Studio");
      expect(hint("free-menu")).toBe("Actions for the next sprint");
      expect(hint("free-copy")).toBe("Copy the config");
    });

    it.each(IDS)("reads a global variable's override button around its saved key %j", (key) => {
      start(globalVariable(key));
      expectPlaced(hint("override"), "project-variable", `Override ${key}`, key);
    });

    it.each([...IDS, ...NAMES, "variable 2"])("reads a variable's value field around what its name field holds, %j", (name) => {
      start(variableRow(name, 2));
      expectPlaced(hint("value"), "project-variable", `Value for ${name}`, name);
    });

    it("reads bb's own fallback of a variable without a name, also as the name field empties and fills", async () => {
      start(variableRow("", 2));
      expectPlaced(hint("value"), "project-variable", "Value for variable 2", "2");
      byId("key").setAttribute("value", "TOKEN");
      byId("value").setAttribute("aria-label", "Value for TOKEN");
      await settle();
      expectPlaced(hint("value"), "project-variable", "Value for TOKEN", "TOKEN");
      byId("key").setAttribute("value", "");
      byId("value").setAttribute("aria-label", "Value for variable 2");
      await settle();
      expectPlaced(hint("value"), "project-variable", "Value for variable 2", "2");
      // A name typed that reads like bb's fallback: the value's hint stays
      // as it was, bb renames the row's Show button (`we`).
      const show = byId("show");
      byId("key").setAttribute("value", "variable 2");
      show.setAttribute("aria-label", "Show variable 2");
      await settle();
      expectPlaced(hint("value"), "project-variable", "Value for variable 2", "variable 2");
      byId("key").setAttribute("value", "");
      show.setAttribute("aria-label", "Show value");
      await settle();
      expectPlaced(hint("value"), "project-variable", "Value for variable 2", "2");
      start(globalVariable("MY KEY"));
      expect(hint("override")).toBe("Override MY KEY");
    });

    it("reads a file opener's choice around the extensions, bb's own by their exact entries", () => {
      for (const extensions of ["env, .ini", "csv", "settings"]) {
        start(fileOpeners(`.${extensions} files`));
        expectPlaced(byId("opener").textContent, "renderer-choice", `.${extensions} files`, extensions);
        expect(byId("opener").textContent).toContain(`.${extensions}`);
      }
      // The same card's choice of file names reads its own template, the names whole.
      for (const named of ["Files named build files", "Files named 2 files", "Files named Dockerfile"]) {
        start(fileOpeners(named));
        expect(byId("opener").textContent, named).toBe(translate(named) ?? named);
        expect(byId("opener").textContent, named).toContain(named.slice("Files named ".length));
      }
      for (const own of [".markdown, .md, .mdx files", ".pdf files"]) {
        start(fileOpeners(own));
        expect(byId("opener").textContent, own).toBe(translate(own) ?? own);
      }
      start(fileOpeners(".env files", "Choose how code blocks and directives are rendered in Markdown."));
      expect(byId("opener").textContent).toBe(".env files");
    });

    it("reads a project's set-up button again as the machine's link goes or comes", async () => {
      start(projectMachine("Studio"));
      expectPlaced(hint("set-up"), "project-machine", "Set up on Studio", "Studio");
      const link = document.querySelector("a")!;
      link.textContent = "Atlas";
      await settle();
      expect(hint("set-up")).toBe(translate("Set up on Studio") ?? "Set up on Studio");
      link.textContent = "Studio";
      await settle();
      expectPlaced(hint("set-up"), "project-machine", "Set up on Studio", "Studio");
    });

    it("reads the settings button and its tooltip around bb's shortcut or a person's own", () => {
      for (const keys of ["\u2318 ,", "Ctrl + ,", "Alt + S", "settings"]) {
        start(settingsButton(keys));
        expectPlaced(hint("settings"), "settings-button", `Settings (${keys})`, keys);
        expect(byId("tip-text").textContent, keys).toBe(hint("settings"));
      }
      start(settingsLink("Alt + S"));
      expectPlaced(hint("sidebar-footer-settings"), "settings-button", "Settings (Alt + S)", "Alt + S");
      expect(byId("tip-text").textContent).toBe(hint("sidebar-footer-settings"));
      start(`<button type="button" id="free" aria-label="Settings (local overrides)"><svg data-icon="Cog"></svg></button>`);
      expect(hint("free")).toBe("Settings (local overrides)");
    });
  });

  describe("the Plugins page", () => {
    it("reads a shelf's link around bb's own label, in the language's words as its heading shows it", () => {
      for (const label of ["New and notable", "BB official", "Developer tools", "Settings"]) {
        start(shelf(label));
        const shown = translate(label) ?? label;
        expect(hint("view-all"), label).toBe(hints.translate("plugin-page", `View all ${label}`, label, shown));
        expect(hint("view-all"), label).toContain(shown);
      }
    });

    it("reads a shelf's link whose header is not the shelf's first child, also once bb takes the node before it away", async () => {
      start(shelf("Developer tools").replace('space-y-[var(--x)]">', 'space-y-[var(--x)]"><div id="before"></div>'));
      const shown = translate("Developer tools") ?? "Developer tools";
      const expected = hints.translate("plugin-page", "View all Developer tools", "Developer tools", shown);
      expect(hint("view-all")).toBe(expected);
      byId("before").remove();
      await settle();
      expect(hint("view-all")).toBe(expected);
    });

    it("leaves a shelf's link whose heading names another shelf, and the same words elsewhere", () => {
      start(shelf("Settings").replace(">Settings</h2>", ">Machines</h2>") + `<a href="/x" id="free" aria-label="View all files">View all</a>`);
      expect(hint("view-all")).toBe("View all Settings");
      expect(hint("free")).toBe("View all files");
    });

    it.each(NAMES)("reads a plugin's screenshots, their lightbox and its update button around %j", (name) => {
      start(screenshots(name) + detailsSection(`Update ${name} to 1.4.0`) + lightbox(`${name} screenshots`, true));
      expectPlaced(hint("carousel"), "plugin-page", `${name} screenshots`, name);
      expectPlaced(hint("update-plugin"), "plugin-page", `Update ${name} to 1.4.0`, [name, "1.4.0"]);
      expectPlaced(byId("lightbox-title").textContent, "plugin-page", `${name} screenshots`, name);
      start(detailsSection(`Update ${name} to abc1234`));
      expectPlaced(hint("update-plugin"), "plugin-page", `Update ${name} to abc1234`, [name, "abc1234"]);
    });

    it("leaves a file's lightbox whose name ends the same way", () => {
      start(lightbox("Team screenshots", false));
      expect(byId("lightbox-title").textContent).toBe("Team screenshots");
    });

    it("leaves an update button outside a plugin's Details, or without a version", () => {
      start(detailsSection("Update Codex to 1.4.0", "Installed") + detailsSection("Update the README to mention pnpm").replace('id="update-plugin"', 'id="update-2"'));
      expect(hint("update-plugin")).toBe("Update Codex to 1.4.0");
      expect(hint("update-2")).toBe("Update the README to mention pnpm");
      start(`<div data-updates-machine=""><button type="button" id="cli" aria-label="Update available · Update Codex to 1.4.0" class="h-6 shrink-0 gap-1.5 px-2 text-xs"><svg data-icon="Download"></svg>Update</button></div>`);
      expect(hint("cli")).toBe("Update available · Update Codex to 1.4.0");
    });
  });

  describe("Settings → Updates", () => {
    it.each(NAMES)("reads one provider's failed update around %j", (name) => {
      start(updatesMachine(`${name} failed`));
      expectPlaced(byId("status").textContent, "updates-failed", `${name} failed`, name);
    });

    it("reads the count of several in the same words", () => {
      for (const count of ["2", "13"]) {
        start(updatesMachine(`${count} failed`));
        expectPlaced(byId("status").textContent, "updates-failed", `${count} failed`, count);
        if (locale === "ru") expect(byId("status").textContent).toBe(`Не удалось обновить: ${count}`);
        if (locale === "ja") expect(byId("status").textContent).toBe(`更新に失敗：${count}`);
      }
    });

    it("leaves bb's other statuses to their entries, and the same words elsewhere", () => {
      start(updatesMachine("Update didn't finish") + `<p id="free">Build failed</p>`);
      expect(byId("status").textContent).toBe(translate("Update didn't finish") ?? "Update didn't finish");
      expect(byId("free").textContent).toBe("Build failed");
    });
  });

  describe("an automation's next run", () => {
    it("reads the time without the year as the browser wrote it", () => {
      for (const time of ["Dec 24, 7:15 PM", "24 дек., 19:15", "12月24日 19:15", "٢٤ ديسمبر، ٧:١٥ م"]) {
        start(automationRow(`Next ${time}`));
        expectPlaced(byId("next").textContent, "automation-next", `Next ${time}`, time);
      }
    });

    it("leaves bb's states, a run without a digit, and the same words elsewhere", () => {
      start(automationRow("Next steps") + `<p id="free">Next Dec 24, 7:15 PM</p>`);
      expect(byId("next").textContent).toBe("Next steps");
      expect(byId("free").textContent).toBe("Next Dec 24, 7:15 PM");
      start(automationRow("Running"));
      expect(byId("next").textContent).toBe(translate("Running") ?? "Running");
    });
  });

  describe("toasts", () => {
    it.each(NAMES)("reads a sidebar slot's crash around the slot %j and the plugin's id, told by bb's title", (name) => {
      for (const title of ["Sidebar header plugin crashed", "Sidebar navigation plugin crashed"]) {
        start(toast(title, `${name} (my-plugin) stopped working.`, null));
        expectPlaced(byId("toast-desc").textContent, "plugin-crash", `${name} (my-plugin) stopped working.`, [name, "my-plugin"]);
        expect(byId("toast-title").textContent).toBe(translate(title) ?? title);
      }
    });

    it("reads a slot whose title holds brackets, and leaves the same words under another title", () => {
      start(toast("Sidebar header plugin crashed", "VS Code (Insiders) (vscode-link) stopped working.", null));
      expectPlaced(byId("toast-desc").textContent, "plugin-crash", "VS Code (Insiders) (vscode-link) stopped working.", ["VS Code (Insiders)", "vscode-link"]);
      start(toast("Build crashed", "VS Code (Insiders) stopped working.", null));
      expect(byId("toast-desc").textContent).toBe("VS Code (Insiders) stopped working.");
    });

    it("reads the description again as bb's title comes or goes", async () => {
      start(toast("Something else", "Notes (notes-plugin) stopped working.", null));
      expect(byId("toast-desc").textContent).toBe("Notes (notes-plugin) stopped working.");
      byId("toast-title").textContent = "Sidebar navigation plugin crashed";
      await settle();
      expectPlaced(byId("toast-desc").textContent, "plugin-crash", "Notes (notes-plugin) stopped working.", ["Notes", "notes-plugin"]);
      byId("toast-title").textContent = "Something else";
      await settle();
      expect(byId("toast-desc").textContent).toBe("Notes (notes-plugin) stopped working.");
    });

    it("reads bb's failed update by its version or commit, told by bb's Details", () => {
      for (const release of ["0.53.0", "1.0.0-beta.2", "a1b2c3d"]) {
        start(toast(`Update to ${release} failed`, "npm exited with code 1", "Details"));
        expectPlaced(byId("toast-title").textContent, "bb-update", `Update to ${release} failed`, release);
      }
      start(toast("Update to Node 22 failed", "npm exited with code 1", "Details"));
      expect(byId("toast-title").textContent).toBe("Update to Node 22 failed");
      start(toast("Update to 0.53.0 failed", null, null));
      expect(byId("toast-title").textContent).toBe("Update to 0.53.0 failed");
    });
  });

  describe("the composer's send button", () => {
    it.each([...NAMES, "Acme."])("reads bb's reason around the provider %j its environment picker shows, and its tooltip", (name) => {
      for (const reason of [`Configure ${name}`, `Configure ${name}.`]) {
        start(composer(name, reason));
        expectPlaced(hint("send"), "compose-blocked", reason, name);
        expect(byId("tip-text").textContent, reason).toBe(hint("send"));
        expect(byId("tip-text").textContent, reason).toContain(name);
      }
    });

    it("leaves a provider's own reason that names no provider of the picker, the project's name neither", () => {
      start(composer("Modal Sandbox", "Configure the region first."));
      expect(hint("send")).toBe("Configure the region first.");
      expect(byId("tip-text").textContent).toBe("Configure the region first.");
      start(composer("Modal Sandbox", "Configure the region", true, "the region"));
      expect(hint("send")).toBe("Configure the region");
      expect(byId("tip-text").textContent).toBe("Configure the region");
      start(`<button type="button" id="free" aria-label="Configure the linter"></button><p id="free-text">Configure Modal Sandbox.</p>`);
      expect(hint("free")).toBe("Configure the linter");
      expect(byId("free-text").textContent).toBe("Configure Modal Sandbox.");
    });

    it("reads the button and its open tooltip again as the picker comes, names another provider or goes", async () => {
      start(composer("Pi", "Configure Modal"));
      expect(hint("send")).toBe("Configure Modal");
      expect(byId("tip-text").textContent).toBe("Configure Modal");
      byId("provider").textContent = "Modal";
      await settle();
      expectPlaced(hint("send"), "compose-blocked", "Configure Modal", "Modal");
      expectPlaced(byId("tip-text").textContent, "compose-blocked", "Configure Modal", "Modal");
      byId("provider").textContent = "Pi";
      await settle();
      expect(hint("send")).toBe("Configure Modal");
      expect(byId("tip-text").textContent).toBe("Configure Modal");
      byId("provider").textContent = "Modal";
      await settle();
      expectPlaced(hint("send"), "compose-blocked", "Configure Modal", "Modal");
      byId("environment").remove();
      await settle();
      expect(hint("send")).toBe("Configure Modal");
      expect(byId("tip-text").textContent).toBe("Configure Modal");
    });

    it("reads the button and its tooltip again as a text nested in the picker's label changes or comes", async () => {
      start(composer("Alpaca", "Configure Alpaca").replace(">Alpaca</span></span>", "><span>Alpaca</span></span></span>"));
      expectPlaced(hint("send"), "compose-blocked", "Configure Alpaca", "Alpaca");
      const inner = byId("provider").firstElementChild!;
      (inner.firstChild as Text).data = "Another";
      await settle();
      expect(hint("send")).toBe("Configure Alpaca");
      expect(byId("tip-text").textContent).toBe("Configure Alpaca");
      expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("Configure Alpaca");
      inner.firstChild!.remove();
      await settle();
      inner.append(document.createTextNode("Alpaca"));
      await settle();
      expectPlaced(hint("send"), "compose-blocked", "Configure Alpaca", "Alpaca");
      expectPlaced(byId("tip-text").textContent, "compose-blocked", "Configure Alpaca", "Alpaca");
    });

    it("keeps the button and its tooltip English where its hints are a protected area's or a developer plugin's", () => {
      const markup = composer("Modal", "Configure Modal");
      const portal = markup.slice(markup.indexOf("<div data-radix-popper-content-wrapper"));
      const shell = markup.slice(0, markup.indexOf("<div data-radix-popper-content-wrapper"));
      for (const wrap of [`<div translate="no">${shell}</div>`, plugin("theme-preview", shell)]) {
        start(wrap + portal);
        expect(hint("send")).toBe("Configure Modal");
        expect(byId("tip-text").textContent).toBe("Configure Modal");
        expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("Configure Modal");
      }
    });
  });

  describe("a diff's file header", () => {
    it.each(NAMES)("reads the Git plugin's Viewed checkbox and the GitHub plugin's toggle around %j", (name) => {
      start(gitFile(name) + githubFile(name, true));
      expectPlaced(hint("viewed"), "diff-file", `Viewed ${name}`, name);
      expectPlaced(hint("toggle"), "diff-file", `Collapse ${name} diff`, name);
      start(githubFile(name, false));
      expectPlaced(hint("toggle"), "diff-file", `Expand ${name} diff`, name);
    });

    it("leaves them where bb's word or the path is not beside them", () => {
      start(gitFile("image.png", "Seen") + githubFile("src/a.ts").replace(">src/a.ts</span>", ">src/b.ts</span>") + `<p id="free">Collapse whitespace diff</p>`);
      expect(hint("viewed")).toBe("Viewed image.png");
      expect(hint("toggle")).toBe("Collapse src/a.ts diff");
      expect(byId("free").textContent).toBe("Collapse whitespace diff");
    });
  });

  describe("the sidebar's plugin warning", () => {
    it.each(NAMES)("reads the warning of %j, its text for screen readers and its tooltip", (name) => {
      for (const label of [`${name} is not running`, `${name} is incompatible`, `${name} is not running: Plugin files are missing.`, `${name} is incompatible: needs bb 0.53`]) {
        start(pluginWarning(label));
        const names = label.includes(": ") ? [name, label.slice(label.indexOf(": ") + 2)] : name;
        expectPlaced(hint("warning"), "plugin-warning", label, names);
        expectPlaced(byId("warning-text").textContent, "plugin-warning", label, names);
        expect(byId("tip-text").textContent, label).toBe(hint("warning"));
      }
    });

    it("leaves a warning whose words read two ways, and the same words elsewhere", () => {
      start(pluginWarning("A is not running: B is incompatible"));
      expect(hint("warning")).toBe("A is not running: B is incompatible");
      expect(byId("warning-text").textContent).toBe("A is not running: B is incompatible");
      start(`<p id="free">Docker is not running</p><button type="button" id="free-hint" aria-label="Docker is not running"></button>`);
      expect(byId("free").textContent).toBe("Docker is not running");
      expect(hint("free-hint")).toBe("Docker is not running");
    });
  });

  describe("the thread list's project icon and a list's search", () => {
    it.each(NAMES)("reads the icon of a thread in the project %j and its tooltip", (name) => {
      start(crossProject(`In project ${name}`));
      expectPlaced(hint("cross"), "thread-project", `In project ${name}`, name);
      expect(byId("tip-text").textContent).toBe(hint("cross"));
    });

    it("keeps bb's other project in its entry, and the same words elsewhere", () => {
      start(crossProject("In another project") + `<p id="free">In project settings</p>`);
      expect(hint("cross")).toBe(translate("In another project") ?? "In another project");
      expect(byId("free").textContent).toBe("In project settings");
    });

    it.each(NAMES)("reads the folded search button's tooltip around the query %j as typed", (query) => {
      start(searchButton("Search plugins", query));
      expectPlaced(byId("tip-text").textContent, "resource-search", `Search: ${query}`, query);
      expect(hint("search")).toBe(translate("Search plugins") ?? "Search plugins");
    });

    it("leaves the same words in a form of search outside a list's toolbar, and elsewhere", () => {
      start(searchButton("Search notes", "TODO", false) + `<p id="free">Search: TODO</p>`);
      expect(byId("tip-text").textContent).toBe("Search: TODO");
      expect(byId("free").textContent).toBe("Search: TODO");
    });
  });

  describe("a phone's recent thread", () => {
    const TITLES = [...NAMES, "Ship it — Thread working", "Fix the login (unsubmitted draft)", "A — B"];

    it.each(TITLES)("reads the link of the thread %j, bb's own status after it in the language's words", (title) => {
      start(recentThread(title, null));
      expectPlaced(hint("recent"), "thread", `Open ${title}`, title);
      for (const status of ["Thread needs user input", "Thread working"]) {
        start(recentThread(title, status));
        const shown = translate(status) ?? status;
        expect(hint("recent"), status).toBe(hints.translate("thread", `Open ${title} — ${status}`, title, title, () => shown));
        expect(hint("recent")).toContain(title);
        expect(hint("recent")).toContain(shown);
      }
    });

    it("keeps a plugin's own row status as written", () => {
      for (const status of ["Open README.md in editor", "Deploying"]) {
        start(recentThread("Fix the login", status));
        expect(hint("recent"), status).toBe(hints.translate("thread", `Open Fix the login — ${status}`, "Fix the login", "Fix the login", (value) => value));
        expect(hint("recent")).toContain(status);
      }
    });

    it("reads the link again as bb changes the title's text in place, removes it and puts it back", async () => {
      start(recentThread("Fix", "Thread working"));
      const shown = translate("Thread working") ?? "Thread working";
      expect(hint("recent")).toBe(hints.translate("thread", "Open Fix — Thread working", "Fix", "Fix", () => shown));
      // bb's title now reads "Fix — Thread working", its link's hint as it was.
      const title = document.querySelector(".bb-thread-title")!;
      (title.firstChild as Text).data = "Fix — Thread working";
      await settle();
      expectPlaced(hint("recent"), "thread", "Open Fix — Thread working", "Fix — Thread working");
      // An inner span of the title (a search's highlight) rewritten.
      title.innerHTML = "<span>Fix</span>";
      await settle();
      expect(hint("recent")).toBe(hints.translate("thread", "Open Fix — Thread working", "Fix", "Fix", () => shown));
      (title.firstChild!.firstChild as Text).data = "Fix — Thread working";
      await settle();
      expectPlaced(hint("recent"), "thread", "Open Fix — Thread working", "Fix — Thread working");
      const parent = title.parentElement!;
      title.remove();
      await settle();
      expect(hint("recent")).toBe("Open Fix — Thread working");
      parent.append(title);
      await settle();
      expectPlaced(hint("recent"), "thread", "Open Fix — Thread working", "Fix — Thread working");
    });

    it("leaves a link whose row shows another title, and reads it again as bb writes the title anew", async () => {
      start(recentThread("Fix the login", null).replace(">Fix the login</span>", ">Other</span>"));
      expect(hint("recent")).toBe("Open Fix the login");
      const title = document.querySelector(".bb-thread-title")!;
      const fresh = document.createElement("span");
      fresh.className = "bb-thread-title font-medium";
      fresh.textContent = "Fix the login";
      title.replaceWith(fresh);
      await settle();
      expectPlaced(hint("recent"), "thread", "Open Fix the login", "Fix the login");
    });
  });

  describe("rank D: the MCP gateway", () => {
    it.each(NAMES)("reads a form field's clear button, a connection's and a tool's switch and a sign-in around %j", (name) => {
      for (const id of ["bb--mcp-gateway", "provider-claude-code", "provider-codex"]) {
        start(formField(id, name));
        expectPlaced(hint("clear"), "plugin-form", `Clear ${name}`, name);
      }
      start(mcpSwitch(name) + mcpTool(name) + mcpSignIn(name));
      expectPlaced(hint("mcp-switch"), "mcp", `${name} in this thread`, name);
      expectPlaced(hint("tool-switch"), "mcp", `${name} on for agents`, name);
      expectPlaced(byId("sign-in").textContent, "mcp", `${name} needs more access`, name);
    });

    it("gives a clear button its English back once its field's label goes", async () => {
      start(formField("bb--mcp-gateway", "Token"));
      expectPlaced(hint("clear"), "plugin-form", "Clear Token", "Token");
      byId("f-label").remove();
      await settle();
      expect(hint("clear")).toBe(translate("Clear Token") ?? "Clear Token");
      expect(hint("clear")).not.toBe(hints.translate("plugin-form", "Clear Token", "Token"));
    });

    it("leaves a clear button outside a plugin's form, a tool's switch beside another tool, a heading under another connection", () => {
      start(formField("other-plugin", "Cache") + mcpTool("search", "fetch") + mcpSignIn("Linear", "GitHub needs more access"));
      expect(hint("clear")).toBe("Clear Cache");
      expect(hint("tool-switch")).toBe("search on for agents");
      expect(byId("sign-in").textContent).toBe("GitHub needs more access");
    });

    it.each(NAMES)("reads an approval card's title and hint around %j, told by bb's button", (name) => {
      start(mcpCard(`Add ${name}?`, "Add", []));
      expectPlaced(byId("card-title").textContent, "mcp", `Add ${name}?`, name);
      expectPlaced(hint("card"), "mcp", `Add ${name}?`, name);
      start(mcpCard(`Change ${name}?`, "Apply", []));
      expectPlaced(byId("card-title").textContent, "mcp", `Change ${name}?`, name);
      start(mcpCard(`Add ${name}?`, "Apply", []));
      expect(byId("card-title").textContent).toBe(`Add ${name}?`);
    });

    it.each(NAMES)("reads a card's project rows and option around the project %j, told by bb's details", (project) => {
      start(
        mcpCard(
          "Change Linear?",
          "Apply",
          [
            ["Where it exists", `This project (${project})`, "Every thread in this project can use it."],
            ["Where it exists", `Project ${project}`, "Every thread in that project can use it."],
            [`This project (${project})`, "On", "Every thread in the project is affected."],
            [`Project ${project}`, "Follow the default", "Every thread in the project is affected."],
          ],
          `This project (${project})`,
        ),
      );
      expectPlaced(byId("value-0").textContent, "mcp", `This project (${project})`, project);
      expectPlaced(byId("value-1").textContent, "mcp", `Project ${project}`, project);
      expectPlaced(byId("dt-2").textContent, "mcp", `This project (${project})`, project);
      expectPlaced(byId("dt-3").textContent, "mcp", `Project ${project}`, project);
      expectPlaced(byId("option").textContent, "mcp", `This project (${project})`, project);
    });

    it("reads the headers a key is sent as, told by bb's value of the row, and leaves the agent's reason", () => {
      start(
        mcpCard("Add Linear?", "Add", [
          ["Sign-in", "An API key, which you enter next", "Sent as the Authorization header."],
          ["Key", "2 new keys, which you enter next", "Sent as the X-Api-Key, X-Team headers."],
          ["Note", "Something else", "Sent as the Authorization header."],
        ]),
      );
      expectPlaced(byId("detail-0").textContent, "mcp", "Sent as the Authorization header.", "Authorization");
      expectPlaced(byId("detail-1").textContent, "mcp", "Sent as the X-Api-Key, X-Team headers.", "X-Api-Key, X-Team");
      expect(byId("detail-2").textContent).toBe("Sent as the Authorization header.");
      expect(document.querySelector("q")!.textContent).toBe("This project (phase two) needs it.");
    });

    it("reads a form of several keys by its title, never the title of one key, the agent's description", () => {
      start(mcpKeys("Keys for Linear", 2));
      expectPlaced(byId("keys-title").textContent, "mcp", "Keys for Linear", "Linear");
      expectPlaced(hint("keys"), "mcp", "Keys for Linear", "Linear");
      start(mcpKeys("Keys for the staging cluster", 1));
      expect(byId("keys-title").textContent).toBe("Keys for the staging cluster");
    });
  });

  describe("rank D: bb harness", () => {
    it.each(NAMES)("reads a provider's and an account's buttons, a new account's heading and the fields around %j", (name) => {
      start(
        harnessRow(`New ${name} account`, null, [`Sign in to another ${name} account`, `Add an API key for ${name}`], harnessForms(name, name)) +
          harnessRow(name, "OpenAI", [`Sign in to ${name} again`, `Use an API key for ${name}`, `Actions for ${name}`]).replace(/id="harness-/g, 'id="acct-').replace('id="harness-title"', 'id="acct-title"'),
      );
      expectPlaced(byId("harness-title").textContent, "harness", `New ${name} account`, name);
      expectPlaced(hint("harness-0"), "harness", `Sign in to another ${name} account`, name);
      expectPlaced(hint("harness-1"), "harness", `Add an API key for ${name}`, name);
      expectPlaced(hint("acct-0"), "harness", `Sign in to ${name} again`, name);
      expectPlaced(hint("acct-1"), "harness", `Use an API key for ${name}`, name);
      expectPlaced(hint("acct-2"), "harness", `Actions for ${name}`, name);
      expectPlaced(hint("key-field"), "harness", `${name} API key`, name);
      expectPlaced(hint("name-field"), "harness", `Name of ${name}`, name);
      expect(byId("acct-title").textContent).toBe(name);
    });

    it("keeps an account's own label that reads like a new account's heading", () => {
      start(harnessRow("New QA account", "OpenAI", []));
      expect(byId("harness-title").textContent).toBe("New QA account");
    });
  });

  describe("rank D: the checkout picker, PDF, ACP, storage retention, bb connect", () => {
    it.each(NAMES)("reads the row that uses the branch %j typed, its hint and its text", (branch) => {
      start(useBranch(branch));
      expectPlaced(byId("use-branch").getAttribute("title"), "branch-picker", `Use ${branch}`, branch);
      expectPlaced(byId("use-text").textContent, "branch-picker", `Use ${branch}`, branch);
      start(useBranch(branch, `branch:${branch}`));
      expect(byId("use-text").textContent).toBe(`Use ${branch}`);
    });

    it.each(NAMES)("reads the PDF viewer's status around %j and an agent's command", (name) => {
      start(pdfRendering(name) + acpAgent(name));
      expectPlaced(hint("pdf-status"), "pdf-preview", `Rendering ${name}`, name);
      expectPlaced(byId("runs").textContent, "acp-registry", `Runs ${name}`, name);
    });

    it.each([...NAMES, "3 threads"])("reads a development instance's checkbox and menu around the thread or folder %j", (name) => {
      for (const thread of [true, false]) {
        start(storageRow(name, thread));
        expectPlaced(hint("storage-select"), "storage", `Select ${name}`, name);
        expectPlaced(hint("storage-menu"), "storage", `Actions for ${name}`, name);
      }
      // Not the row of that name: the hint goes the usual way.
      start(storageRow(name, false).replace(`<p class="truncate text-sm">${escape(name)}</p>`, `<p class="truncate text-sm">other</p>`));
      expect(hint("storage-select")).toBe(translate(`Select ${name}`) ?? `Select ${name}`);
      expect(hint("storage-select")).not.toBe(hints.translate("storage", `Select ${name}`, name));
    });

    it("writes one port as any count", () => {
      start(sharedPorts("Studio", 1));
      expectPlaced(hint("ports"), "shared-ports", "Studio, 1 shared ports", ["Studio", "1"]);
      const expected: Partial<Record<string, string>> = {
        de: "Studio, geteilte Ports: 1",
        es: "Studio, puertos compartidos: 1",
        "pt-BR": "Studio, portas compartilhadas: 1",
        ru: "Studio, общих портов: 1",
      };
      if (expected[locale] !== undefined) expect(hint("ports")).toBe(expected[locale]);
    });

    it.each(NAMES)("reads a machine's group of shared ports around %j and the count it shows", (host) => {
      start(sharedPorts(host, 2));
      expectPlaced(hint("ports"), "shared-ports", `${host}, 2 shared ports`, [host, "2"]);
      start(sharedPorts(host, 2, 3));
      expect(hint("ports")).toBe(translate(`${host}, 2 shared ports`) ?? `${host}, 2 shared ports`);
      expect(hint("ports")).not.toBe(hints.translate("shared-ports", `${host}, 2 shared ports`, [host, "2"]));
    });
  });

  it("gives the user's own entry for a whole label in a place", () => {
    start(plugin("tasks", folderRow("src")), { "Delete folder src": "Mine" });
    expect(hint("delete")).toBe("Mine");
  });
});
