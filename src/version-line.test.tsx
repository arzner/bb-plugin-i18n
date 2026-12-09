// @vitest-environment jsdom
import { act, cleanup, configure, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { messagesFor } from "./messages.js";
import type { UpdateEntry, UpdateJob } from "./update-notice.js";

/** The bb the section talks to, replaced per test. */
const bb = {
  experiment: false,
  saved: [] as UpdateEntry[],
  checked: [] as UpdateEntry[],
  jobs: Promise.resolve([] as UpdateJob[]),
  reads: [] as UpdateJob[],
  started: [] as unknown[],
  checks: [] as unknown[],
  settings: [] as unknown[],
  /** bb's app config; null: never answers. */
  config: { experiments: { pluginUpdates: false } } as { experiments: Record<string, boolean> } | null,
  /** False: a bb before 0.51 without experimental_toSettings. */
  navigable: true,
};

const plugins = {
  listUpdateResults: vi.fn(async () => bb.saved),
  checkUpdates: vi.fn(async (args: unknown) => {
    bb.checks.push(args);
    return bb.checked;
  }),
  experimental_startUpdate: vi.fn(async (args: unknown): Promise<UpdateJob> => {
    bb.started.push(args);
    return { id: "job-1", pluginId: "i18n", state: "queued" };
  }),
  experimental_updateJobs: {
    list: vi.fn(() => bb.jobs),
    get: vi.fn(async (): Promise<UpdateJob> => bb.reads.shift() ?? { id: "job-1", pluginId: "i18n", state: "running" }),
  },
};

const system = {
  config: vi.fn(() => (bb.config === null ? new Promise(() => {}) : Promise.resolve(bb.config))),
};

vi.mock("@get-bb/plugin-sdk/app", () => ({
  useSdk: () => ({ plugins, system }),
  experimental_usePluginId: () => "i18n",
  experimental_useExperiment: () => bb.experiment,
  useBbNavigate: () =>
    bb.navigable ? { experimental_toSettings: (target: unknown) => bb.settings.push(target) } : {},
}));

const { VersionLine, HAS_UPDATE_API } = await import("./version-line.js");

/**
 * Following a job waits a real second between reads; a loaded machine (a live
 * check running next to the tests) needs room beyond that.
 */
const WAIT = 10_000;
vi.setConfig({ testTimeout: 30_000 });
configure({ asyncUtilTimeout: WAIT });

const t = messagesFor(null);
const installed = { version: "aaa", label: "0.4.0" };
const current: UpdateEntry = { id: "i18n", outcome: "current", installed };
const available: UpdateEntry = {
  id: "i18n",
  outcome: "update-available",
  installed,
  candidate: { version: "bbb", label: "0.4.1" },
};
const outsideOnly: UpdateEntry = { ...current, rangeUpgrade: { candidate: { label: "0.5.0" } } };

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
}

const line = () => document.body.textContent ?? "";
const updateButton = () => screen.queryByRole("button", { name: "Update" });

beforeEach(() => {
  Object.assign(bb, {
    experiment: false,
    saved: [],
    checked: [],
    jobs: Promise.resolve([]),
    reads: [],
    started: [],
    checks: [],
    settings: [],
    config: { experiments: { pluginUpdates: false } },
    navigable: true,
  });
  vi.clearAllMocks();
});

afterEach(cleanup);

describe("VersionLine", () => {
  it("is available on the bb this is built against", () => {
    expect(HAS_UPDATE_API).toBe(true);
  });

  it("shows bb's saved answer, then bb's fresh check for this plugin", async () => {
    bb.saved = [current];
    bb.checked = [available];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("Version 0.4.0 · 0.4.1 available · Update"));
    expect(bb.checks).toEqual([expect.objectContaining({ pluginId: "i18n" })]);
  });

  it("asks before it starts bb's update, and Not now cancels", async () => {
    bb.checked = [available];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(updateButton()?.hasAttribute("disabled")).toBe(false));

    fireEvent.click(updateButton()!);
    expect(line()).toContain("Update to 0.4.1?");
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));
    expect(line()).not.toContain("Update to 0.4.1?");
    expect(bb.started).toEqual([]);

    fireEvent.click(updateButton()!);
    fireEvent.click(screen.getByRole("button", { name: "Update" }));
    await waitFor(() => expect(line()).toContain("Updating…"));
    expect(bb.started).toEqual([{ pluginId: "i18n", expectedVersion: "bbb" }]);
  });

  it("keeps the button off until bb's job list is read, then follows a running job", async () => {
    bb.checked = [available];
    const jobs = deferred<UpdateJob[]>();
    bb.jobs = jobs.promise;
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("0.4.1 available"));
    expect(updateButton()?.hasAttribute("disabled")).toBe(true);

    await act(async () => jobs.resolve([{ id: "job-9", pluginId: "i18n", state: "running" }]));
    await waitFor(() => expect(line()).toContain("Updating…"));
    expect(bb.started).toEqual([]);
  });

  it("drops the button for a link to Settings → Updates while bb lists plugin updates", async () => {
    bb.experiment = true;
    bb.config = { experiments: { pluginUpdates: true } };
    bb.checked = [available];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("Version 0.4.0 · 0.4.1 available · Settings → Updates"));
    expect(updateButton()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Settings → Updates" }));
    expect(bb.settings).toEqual([{ section: "updates" }]);
  });

  it("only points to Settings → Updates for a release outside the range", async () => {
    for (const experiment of [false, true]) {
      bb.experiment = experiment;
      bb.config = { experiments: { pluginUpdates: experiment } };
      bb.checked = [outsideOnly];
      render(<VersionLine t={t} />);
      await waitFor(() =>
        expect(line()).toContain(
          "Version 0.4.0 · 0.5.0 available outside the version range · Settings → Updates",
        ),
      );
      expect(updateButton()).toBeNull();
      expect(line()).not.toContain("bb plugin update");
      cleanup();
    }
  });

  it("shows no button before bb has said it does not list plugin updates", async () => {
    bb.config = null;
    bb.checked = [available];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("Version 0.4.0 · 0.4.1 available · Settings → Updates"));
    expect(updateButton()).toBeNull();
  });

  it("shows no button on a bb without the checked update contract, and plain text for the pointer", async () => {
    bb.navigable = false;
    bb.checked = [outsideOnly];
    render(<VersionLine t={t} />);
    await waitFor(() =>
      expect(line()).toContain("Version 0.4.0 · 0.5.0 available outside the version range · Settings → Updates"),
    );
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();

    bb.checked = [available];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("0.4.1 available · Settings → Updates"));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("closes the question when bb offers a different release meanwhile", async () => {
    const later = deferred<UpdateEntry[]>();
    bb.saved = [available];
    plugins.checkUpdates.mockImplementationOnce(() => later.promise);
    render(<VersionLine t={t} />);
    await waitFor(() => expect(updateButton()?.hasAttribute("disabled")).toBe(false));
    fireEvent.click(updateButton()!);
    expect(line()).toContain("Update to 0.4.1?");

    await act(async () =>
      later.resolve([{ ...available, candidate: { version: "ccc", label: "0.4.2" } }]),
    );
    expect(line()).not.toContain("Update to 0.4.1?");
    expect(line()).toContain("0.4.2 available · Update");
    expect(bb.started).toEqual([]);
  });

  it("shows an earlier rollback only next to the release it tried", async () => {
    const rolledBack: UpdateJob = {
      id: "job-0",
      pluginId: "i18n",
      state: "completed",
      result: { outcome: "rolled-back", detail: "Health check failed.", to: { version: "bbb", label: "0.4.1" } },
    };
    bb.jobs = Promise.resolve([rolledBack]);
    bb.checked = [available];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("rolled back"));
    expect(line()).toContain("Health check failed.");
    cleanup();

    bb.jobs = Promise.resolve([rolledBack]);
    bb.checked = [{ ...available, candidate: { version: "ccc", label: "0.4.2" } }];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("0.4.2 available"));
    expect(line()).not.toContain("rolled back");
  });

  it("keeps the button away once bb no longer knows the experiment", async () => {
    bb.config = { experiments: {} };
    bb.checked = [available];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("0.4.1 available · Settings → Updates"));
    expect(updateButton()).toBeNull();
  });

  it("brings the button back when the experiment is turned off elsewhere", async () => {
    bb.experiment = true;
    bb.config = { experiments: { pluginUpdates: true } };
    bb.checked = [available];
    const view = render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("0.4.1 available · Settings → Updates"));

    bb.experiment = false;
    bb.config = { experiments: { pluginUpdates: false } };
    view.rerender(<VersionLine t={t} />);
    await waitFor(() => expect(updateButton()?.hasAttribute("disabled")).toBe(false));
  });

  it("drops a rollback it followed once bb offers a newer release", async () => {
    bb.jobs = Promise.resolve([{ id: "job-9", pluginId: "i18n", state: "running" }]);
    bb.reads = [
      {
        id: "job-9",
        pluginId: "i18n",
        state: "completed",
        result: { outcome: "rolled-back", detail: "Health check failed.", to: { version: "bbb", label: "0.4.1" } },
      },
    ];
    bb.checked = [available];
    plugins.checkUpdates
      .mockImplementationOnce(async () => [available])
      .mockImplementationOnce(async () => [{ ...available, candidate: { version: "ccc", label: "0.4.2" } }]);
    render(<VersionLine t={t} />);
    await waitFor(() => expect(line()).toContain("0.4.2 available"), { timeout: WAIT });
    expect(line()).not.toContain("rolled back");
  });

  it("keeps the result of its own update when bb cannot tell what is available", async () => {
    bb.checked = [available];
    bb.reads = [
      {
        id: "job-1",
        pluginId: "i18n",
        state: "completed",
        result: { outcome: "rolled-back", detail: "Health check failed.", to: { version: "bbb", label: "0.4.1" } },
      },
    ];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(updateButton()?.hasAttribute("disabled")).toBe(false));
    bb.checked = [{ ...current, outcome: "unavailable" }];
    fireEvent.click(updateButton()!);
    fireEvent.click(screen.getByRole("button", { name: "Update" }));
    // After bb's next check: no release offered any more, the rollback still shown.
    await waitFor(
      () => {
        expect(line()).not.toContain("0.4.1 available");
        expect(line()).toContain(t.updateRolledBack("Health check failed."));
      },
      { timeout: WAIT },
    );
  });

  it("ties a rollback without bb's target to the release the user confirmed", async () => {
    bb.checked = [available];
    bb.reads = [
      {
        id: "job-1",
        pluginId: "i18n",
        state: "completed",
        result: { outcome: "rolled-back", detail: "Health check failed." },
      },
    ];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(updateButton()?.hasAttribute("disabled")).toBe(false));
    bb.checked = [{ ...available, candidate: { version: "ccc", label: "0.4.2" } }];
    fireEvent.click(updateButton()!);
    fireEvent.click(screen.getByRole("button", { name: "Update" }));
    await waitFor(() => expect(line()).toContain("0.4.2 available"), { timeout: WAIT });
    expect(line()).not.toContain("rolled back");
  });

  it("reports a rollback of the update it started", async () => {
    bb.checked = [available];
    bb.reads = [
      {
        id: "job-1",
        pluginId: "i18n",
        state: "completed",
        result: { outcome: "rolled-back", detail: "Health check failed." },
      },
    ];
    render(<VersionLine t={t} />);
    await waitFor(() => expect(updateButton()?.hasAttribute("disabled")).toBe(false));
    fireEvent.click(updateButton()!);
    fireEvent.click(screen.getByRole("button", { name: "Update" }));
    await waitFor(() => expect(line()).toContain(t.updateRolledBack("Health check failed.")), { timeout: WAIT });
  });
});
