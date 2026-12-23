/**
 * The Chrome start of the test files (#454): one retry, a timeout of its
 * own per try, Chrome where the live check finds it.
 */
import type { Browser, LaunchOptions } from "playwright-core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CHROME_START_BUDGET, CHROME_START_TIMEOUT, CHROME_START_TRIES, startChrome } from "./vitest.chrome.js";

const fakeBrowser = { close: async () => {} } as unknown as Browser;

/** A launch that fails `failures` times, then gives `fakeBrowser`; the options of every call. */
function launcher(failures: number) {
  const calls: LaunchOptions[] = [];
  const launch = async (options: LaunchOptions) => {
    calls.push(options);
    if (calls.length <= failures) throw new Error(`browserType.launch: Timeout ${CHROME_START_TIMEOUT}ms exceeded (${calls.length})`);
    return fakeBrowser;
  };
  return { calls, launch };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("startChrome (#454)", () => {
  it("gives each try a timeout of its own, and the hook room for every try", () => {
    expect(CHROME_START_TRIES).toBe(2);
    expect(CHROME_START_BUDGET).toBeGreaterThan(CHROME_START_TRIES * CHROME_START_TIMEOUT);
  });

  it("starts the chrome channel with the given args and the try's timeout", async () => {
    vi.stubEnv("CHROME_PATH", "");
    const { calls, launch } = launcher(0);
    expect(await startChrome({ launch, args: ["--x"] })).toBe(fakeBrowser);
    expect(calls).toEqual([{ args: ["--x"], channel: "chrome", timeout: CHROME_START_TIMEOUT }]);
  });

  it("starts CHROME_PATH where it is set", async () => {
    vi.stubEnv("CHROME_PATH", "/opt/chrome/chrome");
    const { calls, launch } = launcher(0);
    await startChrome({ launch });
    expect(calls).toEqual([{ executablePath: "/opt/chrome/chrome", timeout: CHROME_START_TIMEOUT }]);
  });

  it("tries once more after a start that failed, and says so", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { calls, launch } = launcher(1);
    expect(await startChrome({ launch, required: true })).toBe(fakeBrowser);
    expect(calls).toHaveLength(2);
    expect(warn).toHaveBeenCalledOnce();
    expect(String(warn.mock.calls[0]![0])).toMatch(/try 1 of 2.*Timeout 30000ms exceeded \(1\)/);
  });

  it("fails with the last try's error where Chrome is required, after two tries", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { calls, launch } = launcher(5);
    await expect(startChrome({ launch, required: true })).rejects.toThrow(/exceeded \(2\)/);
    expect(calls).toHaveLength(2);
  });

  it("gives null where Chrome is not required (outside CI)", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { calls, launch } = launcher(5);
    expect(await startChrome({ launch, required: false })).toBeNull();
    expect(calls).toHaveLength(2);
  });

  it("requires Chrome in CI by default", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("CI", "true");
    await expect(startChrome({ launch: launcher(5).launch })).rejects.toThrow(/exceeded/);
    vi.stubEnv("CI", "");
    expect(await startChrome({ launch: launcher(5).launch })).toBeNull();
  });
});
