import { describe, expect, it, vi } from "vitest";
import { LOCALES } from "./locale.js";
import { messagesFor } from "./messages.js";
import {
  followUpdateJob,
  runUpdate,
  updateNotice,
  type UpdateApi,
  type UpdateEntry,
  type UpdateJob,
} from "./update-notice.js";

/** bb's entry for a git install at 0.4.0, as `plugins.listUpdateResults` returns it. */
const installed = { version: "d49e80bed523b17abb244d4f23751de300b1a2e8", label: "0.4.0" };
const current: UpdateEntry = { id: "i18n", outcome: "current", installed };
const inRange = { version: "46fba8d53cca99f7104c6ec7047eebde2235221b", label: "0.4.1" };
const outOfRange = { candidate: { label: "0.5.0" }, range: "^0.5.0" };

describe("updateNotice", () => {
  it("shows nothing when bb has no entry for the plugin", () => {
    expect(updateNotice(undefined, false)).toBeNull();
  });

  it("shows the version label, not bb's commit id", () => {
    expect(updateNotice(current, false)).toEqual({ kind: "version", installed: "0.4.0" });
  });

  it("offers an update within the saved range through bb's job", () => {
    const entry: UpdateEntry = { ...current, outcome: "update-available", candidate: inRange };
    expect(updateNotice(entry, false)).toEqual({
      kind: "available",
      installed: "0.4.0",
      available: "0.4.1",
      candidateVersion: inRange.version,
      canUpdate: true,
    });
  });

  it("drops the button once bb lists plugin updates itself", () => {
    const entry: UpdateEntry = { ...current, outcome: "update-available", candidate: inRange };
    expect(updateNotice(entry, true)).toMatchObject({ kind: "available", canUpdate: false });
  });

  it("prefers the release within the range over one outside it", () => {
    const entry: UpdateEntry = {
      ...current,
      outcome: "update-available",
      candidate: inRange,
      rangeUpgrade: outOfRange,
    };
    expect(updateNotice(entry, false)).toMatchObject({ kind: "available", available: "0.4.1" });
  });

  it("never offers a release outside the saved range for a one-click update", () => {
    const entry: UpdateEntry = { ...current, rangeUpgrade: outOfRange };
    for (const listed of [false, true]) {
      expect(updateNotice(entry, listed)).toEqual({
        kind: "outsideRange",
        installed: "0.4.0",
        available: "0.5.0",
        range: "^0.5.0",
      });
    }
  });

  it("shows just the version when bb cannot tell", () => {
    for (const outcome of ["unavailable", "pinned", "incompatible"] as const) {
      expect(updateNotice({ ...current, outcome }, false)).toEqual({
        kind: "version",
        installed: "0.4.0",
      });
    }
  });
});

const running: UpdateJob = { id: "job-1", pluginId: "i18n", state: "running" };
const updated: UpdateJob = {
  id: "job-1",
  pluginId: "i18n",
  state: "completed",
  result: { outcome: "updated" },
};

function fakeApi(jobs: UpdateJob[], start: UpdateJob = running): UpdateApi & {
  started: unknown[];
} {
  const started: unknown[] = [];
  return {
    started,
    experimental_startUpdate: vi.fn(async (args) => {
      started.push(args);
      return start;
    }),
    experimental_updateJobs: { get: vi.fn(async () => jobs.shift() ?? running) },
  };
}

describe("runUpdate", () => {
  it("starts bb's update for the reviewed release and follows the job", async () => {
    const api = fakeApi([running, updated]);
    const outcome = await runUpdate(api, "i18n", inRange.version, new AbortController().signal, 0);
    expect(outcome).toEqual({ kind: "updated" });
    expect(api.started).toEqual([{ pluginId: "i18n", expectedVersion: inRange.version }]);
    expect(api.experimental_updateJobs.get).toHaveBeenCalledTimes(2);
  });

  it("reports a rollback with bb's detail", async () => {
    const api = fakeApi([
      {
        id: "job-1",
        pluginId: "i18n",
        state: "completed",
        result: { outcome: "rolled-back", detail: "health check failed" },
      },
    ]);
    const outcome = await runUpdate(api, "i18n", inRange.version, new AbortController().signal, 0);
    expect(outcome).toEqual({ kind: "rolled-back", detail: "health check failed" });
  });

  it("reports a failed job and a refused start", async () => {
    const failed = fakeApi([{ id: "job-1", pluginId: "i18n", state: "failed", error: "no network" }]);
    expect(await runUpdate(failed, "i18n", "x", new AbortController().signal, 0)).toEqual({
      kind: "failed",
      error: "no network",
    });

    const refused = fakeApi([]);
    refused.experimental_startUpdate = async () => {
      throw new Error("update refused: the release changed after you reviewed it");
    };
    expect(await runUpdate(refused, "i18n", "x", new AbortController().signal, 0)).toEqual({
      kind: "failed",
      error: "update refused: the release changed after you reviewed it",
    });
  });

  it("stops following once the section unmounts", async () => {
    const api = fakeApi([]);
    const controller = new AbortController();
    const pending = followUpdateJob(api, running, controller.signal, 60_000);
    controller.abort();
    expect(await pending).toEqual({ kind: "aborted" });
    expect(api.experimental_updateJobs.get).not.toHaveBeenCalled();
  });

  it("returns at once for a job that has already settled", async () => {
    const api = fakeApi([]);
    expect(await followUpdateJob(api, updated, new AbortController().signal, 0)).toEqual({
      kind: "updated",
    });
    expect(api.experimental_updateJobs.get).not.toHaveBeenCalled();
  });
});

describe("version line messages", () => {
  it("names the version and the update in every language", () => {
    for (const locale of [null, ...LOCALES]) {
      const t = messagesFor(locale);
      expect(t.version("0.4.0")).toContain("0.4.0");
      expect(t.updateAvailable("0.4.1")).toContain("0.4.1");
      expect(t.updateOutsideRange("0.5.0")).toContain("0.5.0");
      expect(t.updateFailed("no network")).toContain("no network");
      for (const text of [t.updateButton, t.updating, t.updateRolledBack, t.updatesLink, t.reviewOutsideRange]) {
        expect(text.trim()).not.toBe("");
      }
    }
  });

  it("uses bb's own labels for the update button and Settings → Updates", () => {
    expect(messagesFor("ru").updateButton).toBe("Обновить");
    expect(messagesFor("de").updateButton).toBe("Aktualisieren");
    expect(messagesFor("zh-CN").updateButton).toBe("更新");
    expect(messagesFor("ru").updatesLink).toBe("Настройки → Обновления");
    expect(messagesFor("de").updatesLink).toBe("Einstellungen → Updates");
    expect(messagesFor("zh-CN").updatesLink).toBe("设置 → 更新");
  });

  it("spaces Latin version numbers off Chinese text", () => {
    const zh = messagesFor("zh-CN");
    expect(zh.version("0.4.0")).toBe("版本 0.4.0");
    expect(zh.updateAvailable("0.4.1")).toBe("可更新至 0.4.1");
    expect(zh.updateOutsideRange("0.5.0")).toBe("0.5.0 已发布，超出版本范围");
  });
});
