/**
 * The labels of Settings, the Plugins page, machines, the server's move and
 * the first-run guide that bb 0.52.0 builds from a template literal (#273,
 * tier 1, the second slice). Each has a template in every language; the
 * names, the counts and bb's own labels in a slot come out as the tests say,
 * and the values bb puts in the slots it excludes have exact entries.
 */
import { describe, expect, it } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { patternsFor, REGISTRY } from "./engine.js";
import { translateValue } from "./translate.js";

/** Each template, a label bb builds with it, and the values that must come out as bb wrote them. */
const LABELS: readonly (readonly [template: string, english: string, keep: readonly string[]])[] = [
  ["A compatible update to {name} is still available. Retry when you’re ready.", "A compatible update to studio-mac is still available. Retry when you’re ready.", ["studio-mac"]],
  ["Abandon only if {name} isn't running the server. If it already took over, two servers will run with the same data.", "Abandon only if studio-mac isn't running the server. If it already took over, two servers will run with the same data.", ["studio-mac"]],
  ["Actions for {name}", "Actions for studio-mac", ["studio-mac"]],
  ["Actions for {n} threads", "Actions for 3 threads", ["3"]],
  ["All {n} machines are offline.", "All 3 machines are offline.", ["3"]],
  ["Allow Full Disk Access for {name}", "Allow Full Disk Access for studio-mac", ["studio-mac"]],
  ["Already installed for use outside bb at {name}, by npm.", "Already installed for use outside bb at studio-mac, by npm.", ["studio-mac"]],
  ["Also listed in {name}", "Also listed in studio-mac", ["studio-mac"]],
  ["Also published in {name}", "Also published in studio-mac", ["studio-mac"]],
  ["Another bb at {name} comes first on your PATH. Remove it to install this one.", "Another bb at studio-mac comes first on your PATH. Remove it to install this one.", ["studio-mac"]],
  ["Another plugin with the ID “{name}” is installed from {name2}. Remove it to install this one.", "Another plugin with the ID “studio-mac” is installed from 0.53.1. Remove it to install this one.", ["studio-mac", "0.53.1"]],
  ["Browse {label} plugins", "Browse Developer tools plugins", []],
  ["Browse to the project folder on {name}, or edit the path directly.", "Browse to the project folder on studio-mac, or edit the path directly.", ["studio-mac"]],
  ["Can't import from {name}", "Can't import from studio-mac", ["studio-mac"]],
  ["Can't reach {name}. Make sure bb is running there, then retry.", "Can't reach studio-mac. Make sure bb is running there, then retry.", ["studio-mac"]],
  ["Cancel signing in to {name}", "Cancel signing in to studio-mac", ["studio-mac"]],
  ["Category: {label}", "Category: All categories", []],
  ["Changelog for bb {name}", "Changelog for bb studio-mac", ["studio-mac"]],
  ["Check {name}'s CLIs again", "Check studio-mac's CLIs again", ["studio-mac"]],
  ["Chooses {name} (from bb).", "Chooses studio-mac (from bb).", ["studio-mac"]],
  ["Chooses {name} ({name2}).", "Chooses studio-mac (0.53.1).", ["studio-mac", "0.53.1"]],
  ["Chooses {name}.", "Chooses studio-mac.", ["studio-mac"]],
  ["Cleanup retried for {name}", "Cleanup retried for studio-mac", ["studio-mac"]],
  ["Collapse finished {name} turns", "Collapse finished studio-mac turns", ["studio-mac"]],
  ["Copy plugin path: {name}", "Copy plugin path: studio-mac", ["studio-mac"]],
  ["Could not read {name}'s cookies.", "Could not read studio-mac's cookies.", ["studio-mac"]],
  ["Couldn't change the permission limit for {name}.", "Couldn't change the permission limit for studio-mac.", ["studio-mac"]],
  ["Couldn't change the settings for {name}.", "Couldn't change the settings for studio-mac.", ["studio-mac"]],
  ["Couldn't check {name}.", "Couldn't check studio-mac.", ["studio-mac"]],
  ["Couldn't confirm the switch to {name}", "Couldn't confirm the switch to studio-mac", ["studio-mac"]],
  ["Couldn't delete the old server copy on {name}.", "Couldn't delete the old server copy on studio-mac.", ["studio-mac"]],
  ["Couldn't move the server to {name}", "Couldn't move the server to studio-mac", ["studio-mac"]],
  ["Couldn't remove {name}.", "Couldn't remove studio-mac.", ["studio-mac"]],
  ["Currently using {name}.", "Currently using studio-mac.", ["studio-mac"]],
  ["Default shortcut for {label}", "Default shortcut for Toggle sidebar", []],
  ["Default shortcuts for {label}", "Default shortcuts for Toggle sidebar", []],
  ["Deleted the old server copy on {name}", "Deleted the old server copy on studio-mac", ["studio-mac"]],
  ["Deleting {name} removes the project and every thread in it, including archived ones. Checkouts stay on disk.", "Deleting studio-mac removes the project and every thread in it, including archived ones. Checkouts stay on disk.", ["studio-mac"]],
  ["Disabling {name} failed", "Disabling studio-mac failed", ["studio-mac"]],
  ["Enabling {name} failed", "Enabling studio-mac failed", ["studio-mac"]],
  ["Enter an absolute WSL path on {name} to the project folder, such as /home/me/repo or /mnt/c/...", "Enter an absolute WSL path on studio-mac to the project folder, such as /home/me/repo or /mnt/c/...", ["studio-mac"]],
  ["Enter an absolute Windows path on {name} to the project folder, such as C:\\Users\\me\\repo.", "Enter an absolute Windows path on studio-mac to the project folder, such as C:\\Users\\me\\repo.", ["studio-mac"]],
  ["Enter an absolute path on {name} to the project folder.", "Enter an absolute path on studio-mac to the project folder.", ["studio-mac"]],
  ["Every machine and app is switching over to {name}. The move can't be cancelled now.", "Every machine and app is switching over to studio-mac. The move can't be cancelled now.", ["studio-mac"]],
  ["Every thread in {name} on {name2} can read and write this folder. Pick a folder outside the project's checkout.", "Every thread in studio-mac on 0.53.1 can read and write this folder. Pick a folder outside the project's checkout.", ["studio-mac", "0.53.1"]],
  ["Failed on {name}.", "Failed on studio-mac.", ["studio-mac"]],
  ["Failed to update {name}.", "Failed to update studio-mac.", ["studio-mac"]],
  ["Files named {name}", "Files named studio-mac", ["studio-mac"]],
  ["Filter plugins by category: {label}", "Filter plugins by category: All categories", []],
  ["From the {name} plugin.", "From the studio-mac plugin.", ["studio-mac"]],
  ["Global value for {name}", "Global value for studio-mac", ["studio-mac"]],
  ["Global variable {name}", "Global variable studio-mac", ["studio-mac"]],
  ["If {name} isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer.", "If studio-mac isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer.", ["studio-mac"]],
  ["Import {n} cookie|Import {n} cookies", "Import 3 cookies", ["3"]],
  ["Imported {n} cookie from {name}|Imported {n} cookies from {name}", "Imported 3 cookies from studio-mac", ["3", "studio-mac"]],
  ["Importing from {name}…", "Importing from studio-mac…", ["studio-mac"]],
  ["Install this {name} plugin from its listed npm package.", "Install this studio-mac plugin from its listed npm package.", ["studio-mac"]],
  ["Install this {name} plugin from its listed source repository.", "Install this studio-mac plugin from its listed source repository.", ["studio-mac"]],
  ["Installed at {name}, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb.", "Installed at studio-mac, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb.", ["studio-mac"]],
  ["Installed at {name}. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex.", "Installed at studio-mac. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex.", ["studio-mac"]],
  ["Installed the bb CLI skills on {name}", "Installed the bb CLI skills on studio-mac", ["studio-mac"]],
  ["It isn’t compatible with this bb. {name} remains installed.", "It isn’t compatible with this bb. studio-mac remains installed.", ["studio-mac"]],
  ["Kept as direct installs: {name}", "Kept as direct installs: studio-mac", ["studio-mac"]],
  ["Last refresh failed: {message}", "Last refresh failed: ENOENT: no such file", ["ENOENT: no such file"]],
  ["Line {n}: expected NAME=value.", "Line 3: expected NAME=value.", ["3"]],
  ["Line {n}: unexpected text after closing quote.", "Line 3: unexpected text after closing quote.", ["3"]],
  ["Line {n}: unterminated \" quote.", "Line 3: unterminated \" quote.", ["3"]],
  ["Line {n}: unterminated ' quote.", "Line 3: unterminated ' quote.", ["3"]],
  ["Marketplace to install {name} from", "Marketplace to install studio-mac from", ["studio-mac"]],
  ["Moving server to {name}", "Moving server to studio-mac", ["studio-mac"]],
  ["Needs version {name} or newer", "Needs version studio-mac or newer", ["studio-mac"]],
  ["No cookies were imported from {name}", "No cookies were imported from studio-mac", ["studio-mac"]],
  ["No old server copy was left on {name}", "No old server copy was left on studio-mac", ["studio-mac"]],
  ["Nothing to update across {n} plugins.", "Nothing to update across 3 plugins.", ["3"]],
  ["Opening the server at {name}…", "Opening the server at studio-mac…", ["studio-mac"]],
  ["Plugin for {label}", "Plugin for Files named README.md", []],
  ["Reconnecting to {name}…", "Reconnecting to studio-mac…", ["studio-mac"]],
  ["Remove \"{name}\" and all of its threads? This cannot be undone.", "Remove \"studio-mac\" and all of its threads? This cannot be undone.", ["studio-mac"]],
  ["Remove \"{name}\" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings.", "Remove \"studio-mac\" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings.", ["studio-mac"]],
  ["Remove \"{name}\" from this project? This cannot be undone.", "Remove \"studio-mac\" from this project? This cannot be undone.", ["studio-mac"]],
  ["Remove {name} approval", "Remove studio-mac approval", ["studio-mac"]],
  ["Retry failed updates on {name}", "Retry failed updates on studio-mac", ["studio-mac"]],
  ["Retry on {name} now", "Retry on studio-mac now", ["studio-mac"]],
  ["Retry update to {name}", "Retry update to studio-mac", ["studio-mac"]],
  ["Retry {name} update to {name2}", "Retry studio-mac update to 0.53.1", ["studio-mac", "0.53.1"]],
  ["Retrying the update on {name}", "Retrying the update on studio-mac", ["studio-mac"]],
  ["Retrying the update on {n} machines", "Retrying the update on 3 machines", ["3"]],
  ["Review the update of {name} to {name2}", "Review the update of studio-mac to 0.53.1", ["studio-mac", "0.53.1"]],
  ["Revokes {name}'s access to this server. {label}", "Revokes studio-mac's access to this server. The provider cleans up resources it owns. Its environments remain as read-only history.", ["studio-mac"]],
  ["Run this command on {name} to bring it back online. It keeps the machine's projects, environments and history.", "Run this command on studio-mac to bring it back online. It keeps the machine's projects, environments and history.", ["studio-mac"]],
  ["Screenshot {n} of {n2}", "Screenshot 3 of 5", ["3", "5"]],
  ["Server moved to {name}", "Server moved to studio-mac", ["studio-mac"]],
  ["Starting the server on {name}…", "Starting the server on studio-mac…", ["studio-mac"]],
  ["The bb machine on this computer added a bb at {name} that can run an older bb. Install replaces it with this one.", "The bb machine on this computer added a bb at studio-mac that can run an older bb. Install replaces it with this one.", ["studio-mac"]],
  ["The marketplace now lists {name}. It may include breaking changes, so bb won’t install it until you review it.", "The marketplace now lists studio-mac. It may include breaking changes, so bb won’t install it until you review it.", ["studio-mac"]],
  ["The marketplace now lists {name}. Review it to change the range and update.", "The marketplace now lists studio-mac. Review it to change the range and update.", ["studio-mac"]],
  ["The new machine will connect to the bb server on {name}. Keep that computer on so the new machine can keep working.", "The new machine will connect to the bb server on studio-mac. Keep that computer on so the new machine can keep working.", ["studio-mac"]],
  ["The server keeps running here. If {name} took over anyway, stop the server there.", "The server keeps running here. If studio-mac took over anyway, stop the server there.", ["studio-mac"]],
  ["The server moved from {name} to {name2}. The old server data is still on {name}, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works.", "The server moved from studio-mac to 0.53.1. The old server data is still on studio-mac, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works.", ["studio-mac", "0.53.1"]],
  ["The server on {name} is starting. This page opens {name2} as soon as it answers.", "The server on studio-mac is starting. This page opens 0.53.1 as soon as it answers.", ["studio-mac", "0.53.1"]],
  ["The server on {name} is starting. This page reconnects as soon as it answers.", "The server on studio-mac is starting. This page reconnects as soon as it answers.", ["studio-mac"]],
  ["The server restarted before the move to {name} finished, so nothing switched over.", "The server restarted before the move to studio-mac finished, so nothing switched over.", ["studio-mac"]],
  ["This computer, {name}, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings > Machines.", "This computer, studio-mac, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings > Machines.", ["studio-mac"]],
  ["Uninstall \"{name}\" and delete its managed files, settings, secrets, stored files, and schedules?", "Uninstall \"studio-mac\" and delete its managed files, settings, secrets, stored files, and schedules?", ["studio-mac"]],
  ["Update all {n} CLI tool|Update all {n} CLI tools", "Update all 3 CLI tools", ["3"]],
  ["Update retry requested for {name}", "Update retry requested for studio-mac", ["studio-mac"]],
  ["Update to {name} failed and was rolled back.", "Update to studio-mac failed and was rolled back.", ["studio-mac"]],
  ["Updating bb on {name}", "Updating bb on studio-mac", ["studio-mac"]],
  ["Updating {n} of {n2}", "Updating 3 of 5", ["3", "5"]],
  ["Value for variable {n}", "Value for variable 3", ["3"]],
  ["Value for {name}", "Value for studio-mac", ["studio-mac"]],
  ["Variable name {n}", "Variable name 3", ["3"]],
  ["View {name} update log", "View studio-mac update log", ["studio-mac"]],
  ["You, from {name}", "You, from studio-mac", ["studio-mac"]],
  ["bb couldn’t activate {name} and restored {name2}.", "bb couldn’t activate studio-mac and restored 0.53.1.", ["studio-mac", "0.53.1"]],
  ["bb {name} has no changelog in the app.", "bb studio-mac has no changelog in the app.", ["studio-mac"]],
  ["{label} Nothing is ready, so bb falls back.", "Branch names follow the title. Nothing is ready, so bb falls back.", []],
  ["{label} Test failed: {message}", "Branch names follow the title. Test failed: ENOENT: no such file", ["ENOENT: no such file"]],
  ["{label} Test: “{message}” from {name} in {n} ms.", "Branch names follow the title. Test: “ENOENT: no such file” from studio-mac in 3 ms.", ["ENOENT: no such file", "studio-mac", "3"]],
  ["{label} The {name} plugin is not loaded.", "Branch names follow the title. The studio-mac plugin is not loaded.", ["studio-mac"]],
  ["{label} Using {name}.", "Branch names follow the title. Using studio-mac.", ["studio-mac"]],
  ["{label} Using {name}. Test failed: {message}", "Branch names follow the title. Using studio-mac. Test failed: ENOENT: no such file", ["studio-mac", "ENOENT: no such file"]],
  ["{label} Using {name}. Test: “{message}” from {name2} in {n} ms.", "Branch names follow the title. Using studio-mac. Test: “ENOENT: no such file” from 0.53.1 in 3 ms.", ["studio-mac", "ENOENT: no such file", "0.53.1", "3"]],
  ["{message}. The last catalog bb validated is still in use.", "ENOENT: no such file. The last catalog bb validated is still in use.", ["ENOENT: no such file"]],
  ["{n} minutes", "3 minutes", ["3"]],
  ["{n} new commit on main|{n} new commits on main", "3 new commits on main", ["3"]],
  ["{n} of {n2} machines", "3 of 5 machines", ["3", "5"]],
  ["{n} other machines have nothing to update", "3 other machines have nothing to update", ["3"]],
  ["{n} skipped", "3 skipped", ["3"]],
  ["{n} skipped ({name})", "3 skipped (studio-mac)", ["3", "studio-mac"]],
  ["{n} skipped ({name} and {name2})", "3 skipped (studio-mac and 0.53.1)", ["3", "studio-mac", "0.53.1"]],
  ["{n} skipped ({name} and {n2} more)", "3 skipped (studio-mac and 5 more)", ["3", "studio-mac", "5"]],
  ["{n} unarchived threads on this machine:", "3 unarchived threads on this machine:", ["3"]],
  ["{n} variable found.|{n} variables found.", "3 variables found.", ["3"]],
  ["{name} (from bb)", "studio-mac (from bb)", ["studio-mac"]],
  ["{name} (listed by the marketplace)", "studio-mac (listed by the marketplace)", ["studio-mac"]],
  ["{name} (tags {name2}vX.Y.Z)", "studio-mac (tags 0.53.1vX.Y.Z)", ["studio-mac", "0.53.1"]],
  ["{name} authorization code", "studio-mac authorization code", ["studio-mac"]],
  ["{name} code blocks", "studio-mac code blocks", ["studio-mac"]],
  ["{name} didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as {name} answers.", "studio-mac didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as studio-mac answers.", ["studio-mac"]],
  ["{name} is available outside the version range {name2} this plugin follows.", "studio-mac is available outside the version range 0.53.1 this plugin follows.", ["studio-mac", "0.53.1"]],
  ["{name} is switching over to the new server. This page opens it as soon as it's ready.", "studio-mac is switching over to the new server. This page opens it as soon as it's ready.", ["studio-mac"]],
  ["{name} isn’t compatible with this bb", "studio-mac isn’t compatible with this bb", ["studio-mac"]],
  ["{name} isn’t compatible with this bb.", "studio-mac isn’t compatible with this bb.", ["studio-mac"]],
  ["{name} screenshot {n}", "studio-mac screenshot 3", ["studio-mac", "3"]],
  ["{name} setup log copied", "studio-mac setup log copied", ["studio-mac"]],
  ["{name} · {n} cookie imported|{name} · {n} cookies imported", "studio-mac · 3 cookies imported", ["studio-mac", "3"]],
  ["{name} — Previous version and data restored.", "studio-mac — Previous version and data restored.", ["studio-mac"]],
  ["{name} — already installed", "studio-mac — already installed", ["studio-mac"]],
  ["{name}'s GitHub avatar", "studio-mac's GitHub avatar", ["studio-mac"]],
  ["{name}'s avatar", "studio-mac's avatar", ["studio-mac"]],
  ["{name}, automatically", "studio-mac, automatically", ["studio-mac"]],
  ["· subdirectory {name}", "· subdirectory studio-mac", ["studio-mac"]],
];

/** Every language's own words for some of them: counts in their plural forms, bb's labels in a slot. */
const EXPECTED: Record<DictionaryLocale, Record<string, string>> = {
  ru: {
    "3 new commits on main": "3 новых коммита в main",
    "5 new commits on main": "5 новых коммитов в main",
    "Retrying the update on 3 machines": "Повторное обновление на машинах (3)",
  },
  de: {
    "1 new commit on main": "1 neuer Commit auf main",
    "2 of 5 machines": "2 von 5 Rechnern",
    "Imported 1 cookie from Chrome": "1 Cookie aus Chrome importiert",
  },
  uk: {
    "21 minutes": "21 хвилина",
    "22 minutes": "22 хвилини",
  },
  es: {
    "Update all 1 CLI tool": "Actualizar 1 herramienta CLI",
    "Update all 4 CLI tools": "Actualizar las 4 herramientas CLI",
  },
  "pt-BR": {
    "1 of 1 machines": "1 de 1 máquina",
    "Imported 1,234 cookies from Arc": "1,234 cookies importados de Arc",
  },
  ja: {
    "Updating 2 of 5": "5件中2件を更新しています",
    "Plugin for Files named README.md": "「ファイル名 README.md」のプラグイン",
  },
  ko: {
    "Screenshot 2 of 5": "스크린샷 2/5",
    "Retrying the update on 3 machines": "머신 3대에서 업데이트를 다시 시도하는 중",
  },
  "zh-CN": {
    "3 skipped (a.com and 2 more)": "已跳过 3 个（a.com 及其他 2 个）",
    "Couldn't move the server to studio-mac": "无法将服务器迁移到 studio-mac",
  },
  "zh-TW": {
    "Line 4: expected NAME=value.": "第 4 行：應為 NAME=value。",
    "Moving server to studio-mac": "正在將伺服器遷移到 studio-mac",
  },
};

/** Values bb puts in a slot that an exact entry translates in every language (`templates-excluded.json`). */
const EXACT_PER_VALUE: readonly string[] = [
  ...["starting", "error", "incompatible", "missing", "needs-configuration", "degraded"].map(
    (status) => `Settings are unavailable while the plugin is ${status}.`,
  ),
  "Test thread titles",
  "Test commit messages",
  "Failed to enable plugin",
  "Failed to disable plugin",
  "Project name",
  "Project name cannot be empty.",
  "ASAP",
  // The fallbacks bb writes where the slot's value is missing.
  "Can't reach this computer. Make sure bb is running there, then retry.",
  "Retrying the update on the requested machine",
  "Run this command on the machine to bring it back online. It keeps the machine's projects, environments and history.",
  "Browse to the project folder, or edit the path directly.",
  "Enter an absolute WSL path to the project folder, such as /home/me/repo or /mnt/c/...",
  "Enter an absolute Windows path to the project folder, such as C:\\Users\\me\\repo.",
  "Enter an absolute path to the project folder.",
  "This computer is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings > Machines.",
];

/** bb's own labels whose exact entries win over the templates around a name. */
const OWN_LABELS: readonly string[] = [
  "1 other machine has nothing to update",
  "1 unarchived thread on this machine:",
  "Nothing to update for 1 plugin.",
  "Couldn't check npm for a newer release.",
  "Failed to update general settings.",
  "Disabling the marketplace failed",
  "Reconnecting to bb…",
  "Claude authorization code",
  // A machine's type and its default for the offline warning: an exact entry for each value bb writes.
  "Laptop (detected)",
  "Unknown (detected)",
  "Show a warning in the sidebar while this machine is offline. Default for laptops: off.",
  "Show a warning in the sidebar while this machine is offline. Default for cloud machines: on.",
  "Filter plugins by category: All categories",
];

/** Sentences of the shapes left out (#375): a person's or an agent's words read the same, so no template reads them. */
const LEFT_OUT: readonly string[] = [
  "Update the README to mention pnpm",
  "Update to the latest release",
  "Retry the build on CI",
  "Import from the old config",
  "Set up on Linux",
  "Sending data to the API",
  "View all files",
  "Checking the build…",
  "Copy the config",
  "Add tests",
  "Build passing",
  "Currently broken",
  "Install dependencies?",
  "Next steps",
  "Override defaults",
  "Refreshed the cache",
  "Tests failed",
  "Worker suspended",
  "Worker resumed",
  "Two screenshots",
  "Read the docs plugin. It is fast.",
];

describe("labels of Settings, the Plugins page, machines and the server's move (#273)", () => {
  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const templates = patternsFor(locale);
    const translate = (english: string) => translateValue(dictionary, english, templates);

    it(`${locale}: reads each label by its template, names and counts as bb wrote them`, () => {
      for (const [template, english, keep] of LABELS) {
        const match = templates.match(english);
        expect(match?.template, english).toBe(template);
        // A translation that reads as bb's English (Brazilian Portuguese's "tags") leaves the label as it is.
        const translated = translate(english) ?? match!.text;
        if (match!.text !== english) expect(translated, english).not.toBe(english);
        for (const part of keep) expect(translated, english).toContain(part);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) {
        expect(translate(english) ?? english, english).toBe(expected);
      }
    });

    it(`${locale}: translates bb's own label in a {label} slot`, () => {
      for (const [english, label] of [
        ["Category: All categories", "All categories"],
        ["Default shortcuts for Toggle sidebar", "Toggle sidebar"],
        [
          "Revokes studio-mac's access to this server. The provider cleans up resources it owns. Its environments remain as read-only history.",
          "The provider cleans up resources it owns. Its environments remain as read-only history.",
        ],
        ["Branch names follow the title. Using bb cloud.", "Branch names follow the title."],
        ["Written when you use the Commit action. Nothing is ready, so bb falls back.", "Written when you use the Commit action."],
      ] as const) {
        expect(translate(english), english).toContain(dictionary[label] ?? label);
      }
      // A noun bb writes for a renderer is itself a template's label ("Files named {name}").
      expect(translate("Plugin for Files named README.md")).toContain(translate("Files named README.md")!);
      // A test's output and a server's message stay as written.
      const tested = translate("Branch names follow the title. Using bb cloud. Test: “Fix the login bug” from bb cloud in 120 ms.")!;
      expect(tested).toContain("Fix the login bug");
      expect(tested).toContain("120");
      expect(tested).toContain(dictionary["Branch names follow the title."]!);
    });

    it(`${locale}: keeps a name that reads like one of bb's labels as written`, () => {
      for (const [english, name] of [
        ["Couldn't remove Desktop.", "Desktop"],
        ["Server moved to Settings", "Settings"],
        ["Global variable Default", "Default"],
      ] as const) {
        const translated = translate(english)!;
        expect(translated, english).toContain(name);
        if (dictionary[name] !== name) expect(translated, english).not.toContain(dictionary[name]!);
      }
    });

    it(`${locale}: reads a label by the template with the most words of its own`, () => {
      for (const [english, template] of [
        ["Retrying the update on 3 machines", "Retrying the update on {n} machines"],
        ["Retrying the update on studio-mac", "Retrying the update on {name}"],
        ["Value for variable 2", "Value for variable {n}"],
        ["Value for API_KEY", "Value for {name}"],
        ["3 skipped (a.com and 2 more)", "{n} skipped ({name} and {n2} more)"],
        ["3 skipped (a.com and b.com)", "{n} skipped ({name} and {name2})"],
        ["3 skipped (a.com)", "{n} skipped ({name})"],
        ["Chooses Mermaid (from bb).", "Chooses {name} (from bb)."],
        ["Chooses Mermaid (diagrams).", "Chooses {name} ({name2})."],
        ["Retry failed updates on studio-mac", "Retry failed updates on {name}"],
        ["Retry Codex update to 0.53.1", "Retry {name} update to {name2}"],
      ] as const) {
        expect(templates.match(english)?.template, english).toBe(template);
      }
    });

    it(`${locale}: leaves bb's own labels to their exact entries`, () => {
      for (const english of OWN_LABELS) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(translate(english), english).toBe(dictionary[english]);
      }
    });

    it(`${locale}: has an exact entry for each value bb puts in the slots it excludes`, () => {
      for (const english of EXACT_PER_VALUE) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(dictionary[english], english).not.toBe(english);
        expect(translate(english), english).toBe(dictionary[english]);
      }
    });

    it(`${locale}: leaves a sentence alone where it reads like a label left out (#375)`, () => {
      for (const english of LEFT_OUT) expect(translate(english), english).toBeNull();
    });
  }
});
