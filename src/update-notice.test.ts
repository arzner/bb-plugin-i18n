import { describe, expect, it, vi } from "vitest";
import { LOCALES } from "./locale.js";
import { messagesFor } from "./messages.js";
import {
  followUpdateJob,
  latestJob,
  MAX_READ_ERRORS,
  startUpdate,
  updateNotice,
  type UpdateApi,
  type UpdateEntry,
  type UpdateJob,
} from "./update-notice.js";

/** bb's entry for a git install at 0.4.0, as `plugins.listUpdateResults` returns it. */
const installed = { version: "d49e80bed523b17abb244d4f23751de300b1a2e8", label: "0.4.0" };
const current: UpdateEntry = { id: "i18n", outcome: "current", installed };
const inRange = { version: "46fba8d53cca99f7104c6ec7047eebde2235221b", label: "0.4.1" };
const outOfRange = { candidate: { label: "0.5.0" } };

describe("updateNotice", () => {
  it("shows nothing when bb has no entry for the plugin", () => {
    expect(updateNotice(undefined, false)).toBeNull();
  });

  it("shows the version label, not bb's commit id", () => {
    expect(updateNotice(current, false)).toEqual({ kind: "version", installed: "0.4.0" });
  });

  it("offers an update within the saved range through bb's job", () => {
    const entry: UpdateEntry = { ...current, outcome: "update-available", candidate: inRange };
    expect(updateNotice(entry, true)).toEqual({
      kind: "available",
      installed: "0.4.0",
      available: "0.4.1",
      candidateVersion: inRange.version,
      canUpdate: true,
    });
  });

  it("drops the button when it is not allowed", () => {
    const entry: UpdateEntry = { ...current, outcome: "update-available", candidate: inRange };
    expect(updateNotice(entry, false)).toMatchObject({ kind: "available", canUpdate: false });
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
      });
    }
  });

  it("shows nothing on a bb whose entries carry no version labels", () => {
    const old = { id: "i18n", outcome: "update-available", installed: { version: "aaa" }, candidate: { version: "bbb" } };
    expect(updateNotice(old as unknown as UpdateEntry, true)).toBeNull();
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

function fakeApi(reads: Array<UpdateJob | Error>): UpdateApi & { started: unknown[] } {
  const started: unknown[] = [];
  return {
    started,
    experimental_startUpdate: vi.fn(async (args) => {
      started.push(args);
      return running;
    }),
    experimental_updateJobs: {
      get: vi.fn(async () => {
        const next = reads.shift() ?? running;
        if (next instanceof Error) throw next;
        return next;
      }),
    },
  };
}

const signal = () => new AbortController().signal;

describe("startUpdate", () => {
  it("asks bb to update to the release the user saw", async () => {
    const api = fakeApi([]);
    expect(await startUpdate(api, "i18n", inRange.version)).toEqual({ job: running });
    expect(api.started).toEqual([{ pluginId: "i18n", expectedVersion: inRange.version }]);
  });

  it("passes on bb's refusal", async () => {
    const api = fakeApi([]);
    api.experimental_startUpdate = async () => {
      throw new Error("update refused: the release changed after you reviewed it");
    };
    expect(await startUpdate(api, "i18n", "x")).toEqual({
      error: "update refused: the release changed after you reviewed it",
    });
  });
});

describe("followUpdateJob", () => {
  it("follows the job until bb settles it", async () => {
    const api = fakeApi([running, updated]);
    expect(await followUpdateJob(api, running, signal(), 0)).toEqual({ kind: "updated" });
    expect(api.experimental_updateJobs.get).toHaveBeenCalledTimes(2);
  });

  it("reports a rollback with bb's detail and a failed job with bb's error", async () => {
    const rolledBack = fakeApi([
      {
        id: "job-1",
        pluginId: "i18n",
        state: "completed",
        result: { outcome: "rolled-back", detail: "health check failed" },
      },
    ]);
    expect(await followUpdateJob(rolledBack, running, signal(), 0)).toEqual({
      kind: "rolled-back",
      detail: "health check failed",
    });
    const failed = fakeApi([{ id: "job-1", pluginId: "i18n", state: "failed", error: "no network" }]);
    expect(await followUpdateJob(failed, running, signal(), 0)).toEqual({
      kind: "failed",
      error: "no network",
    });
  });

  it("does not take a failed read for a failed update", async () => {
    const api = fakeApi([new Error("offline"), new Error("offline"), running, updated]);
    expect(await followUpdateJob(api, running, signal(), 0)).toEqual({ kind: "updated" });
  });

  it("gives up only after bb stays silent", async () => {
    const api = fakeApi(Array.from({ length: MAX_READ_ERRORS }, () => new Error("offline")));
    expect(await followUpdateJob(api, running, signal(), 0)).toEqual({ kind: "lost" });
  });

  it("stops following once the section unmounts", async () => {
    const api = fakeApi([]);
    const controller = new AbortController();
    const pending = followUpdateJob(api, running, controller.signal, 60_000);
    controller.abort();
    expect(await pending).toEqual({ kind: "aborted" });
    expect(api.experimental_updateJobs.get).not.toHaveBeenCalled();
  });

  it("drops a read that returns after the section unmounted", async () => {
    const controller = new AbortController();
    const api = fakeApi([]);
    api.experimental_updateJobs.get = vi.fn(async () => {
      controller.abort();
      return updated;
    });
    expect(await followUpdateJob(api, running, controller.signal, 0)).toEqual({ kind: "aborted" });
  });

  it("returns at once for a job that has already settled", async () => {
    const api = fakeApi([]);
    expect(await followUpdateJob(api, updated, signal(), 0)).toEqual({ kind: "updated" });
    expect(api.experimental_updateJobs.get).not.toHaveBeenCalled();
  });
});

describe("latestJob", () => {
  const other: UpdateJob = { id: "job-0", pluginId: "memory", state: "running" };
  const failed: UpdateJob = { id: "job-2", pluginId: "i18n", state: "failed", error: "x" };

  it("prefers the plugin's running job, else its newest", () => {
    expect(latestJob([other, updated, failed], "i18n")).toBe(failed);
    expect(latestJob([running, failed], "i18n")).toBe(running);
    expect(latestJob([other], "i18n")).toBeUndefined();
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
      expect(t.confirmUpdate("0.4.1")).toContain("0.4.1");
      expect(t.updateRolledBack("Health check failed.")).toContain("Health check failed.");
      for (const text of [t.updateButton, t.updating, t.updateRolledBack(), t.updatesLink, t.notNow, t.updateLost]) {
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
    expect(messagesFor("ru").notNow).toBe("Не сейчас");
    expect(messagesFor("de").notNow).toBe("Nicht jetzt");
    expect(messagesFor("zh-CN").notNow).toBe("暂不");
  });

  it("spaces Latin version numbers off Chinese text", () => {
    const zh = messagesFor("zh-CN");
    expect(zh.version("0.4.0")).toBe("版本 0.4.0");
    expect(zh.updateAvailable("0.4.1")).toBe("可更新至 0.4.1");
    expect(zh.updateOutsideRange("0.5.0")).toBe("0.5.0 已发布，超出版本范围");
  });

  it("puts no space after a full-width stop, one after a Latin stop", () => {
    expect(messagesFor("zh-CN").updateRolledBack("Health check failed.")).toBe(
      "更新已回滚，原版本继续运行。Health check failed.",
    );
    expect(messagesFor(null).updateRolledBack("Health check failed.")).toBe(
      "The update was rolled back; this version keeps running. Health check failed.",
    );
    expect(messagesFor("ru").updateRolledBack()).toBe("Обновление откачено, работает прежняя версия.");
  });
});
