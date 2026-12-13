// @vitest-environment jsdom
/**
 * Names a person gave that bb 0.52.0 renders without a marker of their own
 * (#184), in every language of the registry: a machine's projects on its
 * settings page, the machines of the dialog that installs bb's CLI skills,
 * a child thread's title above its card in the parent. (The worktree
 * plugin's projects and folders are kept since #183, src/warm-worktrees.test.ts.)
 * A name that reads like a label ("Settings", "Docs", "Server") stays as
 * written, bb's labels beside it are translated, and a translation of ours
 * that bb moves there gets its English back.
 */
import { afterEach, describe, expect, it } from "vitest";

import { approvalLabelsFor, contextFor, dictionaryFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue, USER_CONTENT_SELECTOR } from "./translate.js";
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

/** Lets the observer see the changes, then processes them. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  translator!.flush();
}

// ---------------------------------------------------------------------------
// bb 0.52.0's markup
// ---------------------------------------------------------------------------

/**
 * A label row of a settings page (settings-section `f`): bb's label, then
 * its value.
 */
const labelRow = (label: string, value: string, id: string) =>
  `<div class="@container/settings w-full min-w-0 py-2.5 first:pt-0 last:pb-0">` +
  `<div class="flex items-center gap-3 py-2.5 text-sm first:pt-0 last:pb-0 flex-col py-0 items-stretch gap-1.5">` +
  `<span id="${id}-label" class="shrink-0 text-foreground">${label}</span>` +
  `<div class="flex min-w-0 flex-wrap items-center justify-start gap-2 text-left text-subtle-foreground">${value}</div></div></div>`;

/**
 * A machine's settings page, the row "Projects" (MachineSettingsView): a
 * link to each project's settings with bb's " · " between them, or bb's
 * "None".
 */
const projectsRow = (projects: readonly { id: string; name: string }[]) =>
  labelRow(
    "Projects",
    projects.length === 0
      ? `<span id="none">None</span>`
      : `<span class="min-w-0 truncate">` +
          projects
            .map(
              ({ id, name }, index) =>
                `<span>${index > 0 ? " · " : ""}<a id="${id}" href="/settings/projects/${id}" class="hover:text-foreground">${escape(name)}</a></span>`,
            )
            .join("") +
          `</span>`,
    "projects",
  );

/** The page around it: bb's section with the row, and the row "Installed" beside it. */
const machinePage = (projects: readonly { id: string; name: string }[]) =>
  `<section data-settings-anchor="Machine" class="@container/settings scroll-mt-4 space-y-3">` +
  `<div class="rounded-lg border border-border bg-card px-4 py-3.5"><div class="divide-y divide-border">` +
  projectsRow(projects) +
  labelRow("Installed", `<span id="installed-value">None installed</span>`, "installed") +
  `</div></div></section>`;

/**
 * The dialog that installs bb's CLI skills (SettingsView `jl`) with several
 * machines: per machine a `label` with the checkbox (its `aria-label` the
 * name), the status dot, the name and bb's status.
 */
function skillsDialog(machines: readonly { id: string; name: string; status?: string; connected?: boolean }[]) {
  return (
    `<div role="dialog" aria-describedby="d-desc" aria-labelledby="d-title" data-state="open">` +
    `<div><h2 id="d-title">Install bb CLI skills</h2><p id="d-desc">Choose the machines to install them onto. Each one gets the skills in ~/.agents/skills and ~/.claude/skills, replacing any copy already there.</p></div>` +
    `<div class="flex flex-col gap-1 py-1">` +
    machines
      .map(
        ({ id, name, status, connected = true }) =>
          `<label class="flex items-center gap-2.5 rounded-md px-1 py-2 text-sm">` +
          `<button type="button" role="checkbox" id="${id}-check" aria-checked="true" data-state="checked" aria-label="${escape(name)}" value="on">` +
          `<span data-state="checked" style="pointer-events: none;"><svg aria-hidden="true"></svg></span></button>` +
          `<span aria-hidden="true" class="size-1.5 shrink-0 rounded-full ${connected ? "bg-success" : "border border-muted-foreground"}"></span>` +
          `<span id="${id}" class="min-w-0 truncate">${escape(name)}</span>` +
          (status === undefined ? "" : `<span id="${id}-status" class="ml-auto shrink-0 text-xs text-subtle-foreground">${status}</span>`) +
          `</label>`,
      )
      .join("") +
    `</div><div><button type="button" id="cancel">Cancel</button><button type="button" id="install">Install</button></div></div>`
  );
}

/**
 * A child thread's card in its parent (`_Y`): "<child's title>: <prompt>",
 * the arrows between several, then the card in line.
 */
const APPROVAL_CARD =
  `<section aria-label="Approval needed" data-testid="approval-banner" data-presentation="inline" class="flex min-h-0 flex-col">` +
  `<div><div data-testid="command-preview"><pre>$ npm test</pre></div></div></section>`;
/** A plugin's form (`FJ`): bb wraps its card in a `div` of its own. */
const PLUGIN_CARD =
  `<div data-testid="plugin-request-banner" data-request-kind="form">` +
  `<section aria-label="Settings" data-presentation="inline" class="flex min-h-0 flex-col"><div><p>Pick a value</p></div></section></div>`;
const childPanel = (title: string, prompt: string, card = APPROVAL_CARD) =>
  `<div class="px-3 pb-2 pt-2"><div class="flex min-w-0 items-start justify-between gap-2">` +
  `<p class="max-h-[calc(5lh+0.125rem)] min-w-0 flex-1 overflow-y-auto px-2.5 pt-0.5 text-xs text-foreground">` +
  `<a id="child-title" href="/threads/thr_child" class="underline underline-offset-2">${escape(title)}</a>: ` +
  `<span id="prompt" class="text-muted-foreground">${escape(prompt)}</span></p>` +
  `<div class="-mr-1.5 flex shrink-0 items-center text-xs"><button id="previous" type="button" aria-label="Previous question"></button>` +
  `<span class="whitespace-nowrap">1 of 2</span><button type="button" aria-label="Next question"></button></div></div>` +
  `<span aria-live="polite" class="sr-only">Question 1 of 2</span><div class="mt-1.5">${card}</div></div>`;

// ---------------------------------------------------------------------------

const NAMES = ["Settings", "Docs", "Server", "Cancel", "None"];

describe.each(REGISTRY)("names without a marker in %s (#184)", (locale) => {
  const dictionary = dictionaryFor(locale);
  const templates = patternsFor(locale);
  /** What `locale` shows for one of bb's labels on its own: its translation, or its English. */
  const bbLabel = (english: string) => translateValue(dictionary, english, templates) ?? english;
  /** The names below that this language translates: the ones a missing anchor would show. */
  const keys = NAMES.filter((name) => bbLabel(name) !== name);

  function start(markup: string, options: Partial<ConstructorParameters<typeof Translator>[0]> = {}) {
    document.body.innerHTML = markup;
    translator = new Translator({
      dictionary,
      templates,
      approvalLabels: approvalLabelsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
      ...options,
    });
    translator.start();
    return translator;
  }

  it("has the labels the places are tested with", () => {
    expect(keys).toEqual(expect.arrayContaining(["Settings", "Docs", "Cancel"]));
    for (const key of ["Projects", "None", "Installed", "Install bb CLI skills", "Out of date", "Disconnected"]) {
      expect(bbLabel(key), key).not.toBe(key);
    }
  });

  describe("a machine's projects on its settings page", () => {
    it("keeps each project's name and translates bb's labels", () => {
      start(machinePage(NAMES.map((name, index) => ({ id: `proj_${index}`, name }))));
      NAMES.forEach((name, index) => expect(byId(`proj_${index}`).textContent, name).toBe(name));
      expect(byId("projects-label").textContent).toBe(bbLabel("Projects"));
      expect(byId("installed-label").textContent).toBe(bbLabel("Installed"));
      expect(byId("installed-value").textContent).toBe(bbLabel("None installed"));
      expect(byId("proj_0").closest(USER_CONTENT_SELECTOR)).not.toBeNull();
    });

    it("translates bb's \"None\" without projects, and bb's Personal project", () => {
      start(machinePage([]));
      expect(byId("none").textContent).toBe(bbLabel("None"));
      translator!.stop();
      start(machinePage([{ id: "proj_personal", name: "Personal" }]));
      expect(byId("proj_personal").textContent).toBe(bbLabel("Personal"));
    });

    it("translates a link to a project's settings that is not in such a row", () => {
      start(
        `<div role="menu"><a id="menu-link" href="/settings/projects/proj_1" role="menuitem">Settings</a></div>` +
          labelRow("Projects", `<a id="bare" href="/settings/projects/proj_2">Settings</a>`, "other"),
      );
      expect(byId("menu-link").textContent).toBe(bbLabel("Settings"));
      expect(byId("bare").textContent).toBe(bbLabel("Settings"));
    });

    it("gives a label of ours its English back when bb moves it into a project's link", async () => {
      start(machinePage([{ id: "proj_1", name: "Draft" }]) + `<p><span id="loose">Settings</span></p>`);
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Settings"));
      byId("proj_1").replaceChildren(loose);
      await settle();
      expect(byId("proj_1").textContent).toBe("Settings");
    });
  });

  describe("the machines of the dialog that installs bb's CLI skills", () => {
    const machines = NAMES.map((name, index) => ({ id: `m${index}`, name, status: index === 0 ? "Out of date" : "Installed" }));

    it("keeps each machine's name and its checkbox's hint, and translates bb's labels", () => {
      start(skillsDialog([...machines, { id: "off", name: "Docs", status: "Disconnected", connected: false }]));
      NAMES.forEach((name, index) => {
        expect(byId(`m${index}`).textContent, name).toBe(name);
        expect(byId(`m${index}-check`).getAttribute("aria-label"), name).toBe(name);
      });
      expect(byId("off").textContent).toBe("Docs");
      expect(byId("off-status").textContent).toBe(bbLabel("Disconnected"));
      expect(byId("m0-status").textContent).toBe(bbLabel("Out of date"));
      expect(byId("m1-status").textContent).toBe(bbLabel("Installed"));
      expect(byId("d-title").textContent).toBe(bbLabel("Install bb CLI skills"));
      expect(byId("cancel").textContent).toBe(bbLabel("Cancel"));
      expect(byId("install").textContent).toBe(bbLabel("Install"));
    });

    it("translates a checkbox's hint that is not the name beside it, and a checkbox without a status dot", () => {
      start(
        skillsDialog([{ id: "m", name: "Atlas" }]).replace('aria-label="Atlas"', 'aria-label="Settings"') +
          `<div role="dialog"><label><button type="button" role="checkbox" id="plain-check" aria-label="Settings"></button>` +
          `<span id="plain">Settings</span></label></div>`,
      );
      expect(byId("m").textContent).toBe("Atlas");
      expect(byId("m-check").getAttribute("aria-label")).toBe(bbLabel("Settings"));
      expect(byId("plain-check").getAttribute("aria-label")).toBe(bbLabel("Settings"));
      expect(byId("plain").textContent).toBe(bbLabel("Settings"));
    });

    it("gives the checkbox's hint its English back when the name beside it comes later", async () => {
      start(skillsDialog([{ id: "m", name: "Settings" }, { id: "n", name: "Cancel" }]).replace('<span id="n" class="min-w-0 truncate">Cancel</span>', "").replace(">Settings</span>", "></span>"));
      expect(byId("m-check").getAttribute("aria-label")).toBe(bbLabel("Settings"));
      expect(byId("n-check").getAttribute("aria-label")).toBe(bbLabel("Cancel"));
      byId("m").textContent = "Settings";
      const name = document.createElement("span");
      name.id = "n";
      name.className = "min-w-0 truncate";
      name.textContent = "Cancel";
      byId("n-check").parentElement!.append(name);
      await settle();
      expect(byId("m").textContent).toBe("Settings");
      expect(byId("m-check").getAttribute("aria-label")).toBe("Settings");
      expect(byId("n").textContent).toBe("Cancel");
      expect(byId("n-check").getAttribute("aria-label")).toBe("Cancel");
    });

    it("gives a translation of ours its English back when bb renames the machine to a key", async () => {
      start(skillsDialog([{ id: "m", name: "Atlas" }]) + `<p><span id="loose">Settings</span></p>`);
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Settings"));
      byId("m").replaceChildren(loose);
      byId("m-check").setAttribute("aria-label", "Settings");
      await settle();
      expect(byId("m").textContent).toBe("Settings");
      expect(byId("m-check").getAttribute("aria-label")).toBe("Settings");
    });
  });

  describe("a child thread's title above its card", () => {
    it("keeps the title and translates bb's words around it", () => {
      start(childPanel("Settings", "Do you want to run this command?"));
      expect(byId("child-title").textContent).toBe("Settings");
      expect(byId("child-title").closest(USER_CONTENT_SELECTOR)).not.toBeNull();
      // A command's card: the prompt beside it is the agent's (#179).
      expect(byId("prompt").textContent).toBe("Do you want to run this command?");
      expect(byId("previous").getAttribute("aria-label")).toBe(bbLabel("Previous question"));
    });

    it("keeps the title beside a plugin's form, which bb wraps, and before bb shows the card", async () => {
      start(childPanel("Settings", "Pick a value", PLUGIN_CARD));
      expect(byId("child-title").textContent).toBe("Settings");
      translator!.stop();
      start(childPanel("Cancel", "Waiting", ""));
      expect(byId("child-title").textContent).toBe("Cancel");
      byId("child-title").closest(".px-3")!.querySelector(".mt-1\\.5")!.innerHTML = APPROVAL_CARD;
      await settle();
      expect(byId("child-title").textContent).toBe("Cancel");
    });

    it("translates a link in a paragraph that is not a child's line", () => {
      start(`<div><div><p><a id="other" href="/threads/thr_x">Settings</a>: <span>x</span></p></div></div>`);
      expect(byId("other").textContent).toBe(bbLabel("Settings"));
    });

    it("gives a label of ours its English back when bb moves it into the title", async () => {
      start(childPanel("Draft", "npm test") + `<p><span id="loose">Cancel</span></p>`);
      const loose = byId("loose").firstChild as Text;
      expect(loose.data).toBe(bbLabel("Cancel"));
      byId("child-title").replaceChildren(loose);
      await settle();
      expect(byId("child-title").textContent).toBe("Cancel");
    });
  });

  it("collects none of the names as missing", () => {
    const instance = start(
      machinePage([{ id: "proj_1", name: "Acme Clients" }]) +
        skillsDialog([{ id: "m", name: "Studio Mac", status: "Installed" }]) +
        childPanel("Fix the login bug", "npm test"),
      { collectMissing: true },
    );
    const missing = instance.missingStrings().map(({ text }) => text);
    for (const name of ["Acme Clients", "Studio Mac", "Fix the login bug"]) expect(missing).not.toContain(name);
  });

  it("puts bb's English back when translation is turned off", () => {
    start(machinePage([{ id: "proj_1", name: "Settings" }]) + skillsDialog([{ id: "m", name: "Settings", status: "Installed" }]));
    translator!.stop();
    translator = null;
    expect(byId("projects-label").textContent).toBe("Projects");
    expect(byId("m-status").textContent).toBe("Installed");
    expect(byId("proj_1").textContent).toBe("Settings");
    expect(byId("m-check").getAttribute("aria-label")).toBe("Settings");
  });
});
