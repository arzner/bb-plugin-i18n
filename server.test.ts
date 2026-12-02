import { createFakePluginHost } from "@get-bb/plugin-sdk/testing";
import { describe, expect, it } from "vitest";

import plugin from "./server.js";

async function load(settings: Record<string, boolean> = {}) {
  const host = createFakePluginHost({ pluginId: "i18n", settings });
  await plugin(host.bb);
  return host;
}

type Row = { locale: string; text: string; count: number };

describe("collection of untranslated strings", () => {
  it("writes nothing while collecting is off", async () => {
    const { harness } = await load();
    const result = await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Merge base"],
    });
    expect(result).toEqual({ accepted: 0, collecting: false });

    const status = await harness.behavior.callRpc("status", null);
    expect(status).toEqual({ collecting: false, missingCount: 0 });
  });

  it("accumulates strings and counts repeats", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Merge base", "Worktree", "Merge base"],
    });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Merge base"],
    });

    const { rows } = (await harness.behavior.callRpc("listMissing", {
      locale: "ru",
      limit: 10,
    })) as { rows: Row[] };

    expect(rows.map((row) => [row.text, row.count])).toEqual([
      ["Merge base", 3],
      ["Worktree", 1],
    ]);
  });

  it("keeps languages apart", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Worktree"],
    });
    await harness.behavior.callRpc("reportMissing", {
      locale: "de",
      strings: ["Worktree", "Merge base"],
    });

    const ru = (await harness.behavior.callRpc("listMissing", {
      locale: "ru",
      limit: 10,
    })) as { rows: Row[] };
    const de = (await harness.behavior.callRpc("listMissing", {
      locale: "de",
      limit: 10,
    })) as { rows: Row[] };
    const all = (await harness.behavior.callRpc("listMissing", {
      limit: 10,
    })) as { rows: Row[] };

    expect(ru.rows.map((row) => row.text)).toEqual(["Worktree"]);
    expect(de.rows.map((row) => row.text).sort()).toEqual(["Merge base", "Worktree"]);
    expect(all.rows).toHaveLength(3);
    expect(all.rows.every((row) => row.count === 1)).toBe(true);
  });

  it("collapses whitespace and drops empty and too long strings", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["  Merge   base ", "   ", "x".repeat(201)],
    });

    const { rows } = (await harness.behavior.callRpc("listMissing", {
      limit: 10,
    })) as { rows: Row[] };
    expect(rows.map((row) => row.text)).toEqual(["Merge base"]);
  });

  it("clears one language or everything", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    await harness.behavior.callRpc("reportMissing", { locale: "de", strings: ["Worktree"] });

    expect(await harness.behavior.callRpc("clearMissing", { locale: "de" })).toEqual({
      removed: 1,
    });
    expect(await harness.behavior.callRpc("status", null)).toEqual({
      collecting: true,
      missingCount: 1,
    });
    expect(await harness.behavior.callRpc("clearMissing", null)).toEqual({ removed: 1 });
    expect(await harness.behavior.callRpc("status", null)).toEqual({
      collecting: true,
      missingCount: 0,
    });
  });

  it("refuses a batch over the limit at the schema boundary", async () => {
    const { harness } = await load({ collectMissing: true });
    await expect(
      harness.behavior.callRpc("reportMissing", {
        locale: "ru",
        strings: Array.from({ length: 201 }, (_, index) => `s${index}`),
      }),
    ).rejects.toThrow();
  });

  it("refuses a malformed locale", async () => {
    const { harness } = await load({ collectMissing: true });
    await expect(
      harness.behavior.callRpc("reportMissing", { locale: "../ru", strings: ["x"] }),
    ).rejects.toThrow();
  });
});

describe("bb i18n", () => {
  it("shows the state and how to turn collecting on", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["stats"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("collecting: off");
    expect(result.stdout).toContain("bb plugin config i18n set collectMissing true");
  });

  it("prints collected strings by frequency", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", {
      locale: "ru",
      strings: ["Worktree", "Merge base", "Merge base"],
    });

    const result = await harness.behavior.runCli(["missing", "--limit", "1"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Merge base");
    expect(result.stdout).not.toContain("Worktree");
  });

  it("filters by language", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    await harness.behavior.callRpc("reportMissing", { locale: "de", strings: ["Merge base"] });

    const result = await harness.behavior.runCli(["missing", "--locale", "de"]);
    expect(result.stdout).toContain("Merge base");
    expect(result.stdout).not.toContain("Worktree");
  });

  it("prints JSON on request", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    const result = await harness.behavior.runCli(["missing", "--json"]);
    expect(JSON.parse(result.stdout ?? "")).toMatchObject({
      rows: [{ locale: "ru", text: "Worktree", count: 1 }],
    });
  });

  it("clears the collection", async () => {
    const { harness } = await load({ collectMissing: true });
    await harness.behavior.callRpc("reportMissing", { locale: "ru", strings: ["Worktree"] });
    const result = await harness.behavior.runCli(["clear"]);
    expect(result.stdout).toContain("removed: 1");
  });

  it("rejects a malformed --locale", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["missing", "--locale", "Russian"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("invalid --locale");
  });

  it("complains about an unknown command", async () => {
    const { harness } = await load();
    const result = await harness.behavior.runCli(["nonsense"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("unknown command");
  });
});
