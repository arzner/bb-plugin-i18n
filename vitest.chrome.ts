/**
 * Chrome for the test files that need a real browser (#454): one way to
 * start it, with a start timeout of its own and one retry, instead of
 * vitest's 10 s hook timeout or a global one.
 *
 * Chrome is CHROME_PATH or the "chrome" channel, as the live check starts
 * it. A start that fails twice fails the file in CI; outside CI it gives
 * null, and the file's Chrome cases skip themselves (a host without
 * Chrome).
 *
 * The timeouts: a start takes 0.2 s on an idle host and took over 10 s on
 * a loaded CI runner (run 51426253349, `tools/livecheck-scan.test.mjs`). A
 * try gets `CHROME_START_TIMEOUT` (30 s, three times what failed there);
 * a start that has not finished by then is stuck rather than slow, so the
 * second try starts a fresh Chrome instead of waiting on the first. The
 * hook or case that starts Chrome gets `CHROME_START_BUDGET`: both tries
 * and the time Playwright takes to end a stuck one.
 */
import { afterAll, beforeAll } from "vitest";
import { chromium, type Browser, type LaunchOptions } from "playwright-core";

/** How long one try to start Chrome may take (Playwright's `timeout` of `launch`). */
export const CHROME_START_TIMEOUT = 30_000;

/** How many times a start is tried: once, and once more after a failure. */
export const CHROME_START_TRIES = 2;

/** The timeout of a hook or case that starts Chrome: every try, and 10 s to end a stuck one. */
export const CHROME_START_BUDGET = CHROME_START_TRIES * CHROME_START_TIMEOUT + 10_000;

/** Playwright's launch options (`args`), without where Chrome is and the timeout: `startChrome` sets those. */
export interface StartChromeOptions extends Omit<LaunchOptions, "channel" | "executablePath" | "timeout"> {
  /** Starts one Chrome; Playwright's `chromium.launch` unless a test gives its own. */
  readonly launch?: (options: LaunchOptions) => Promise<Browser>;
  /** Whether a start that fails twice fails the file (CI) or gives null; the environment's CI by default. */
  readonly required?: boolean;
}

/**
 * Starts Chrome: CHROME_PATH or the "chrome" channel, each try within
 * `CHROME_START_TIMEOUT`, tried `CHROME_START_TRIES` times. Throws the last
 * failure where Chrome is required (CI), else gives null.
 */
export async function startChrome({ launch, required = Boolean(process.env.CI), ...options }: StartChromeOptions = {}): Promise<Browser | null> {
  const start = launch ?? ((launchOptions: LaunchOptions) => chromium.launch(launchOptions));
  const where: LaunchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" };
  let failure: unknown = null;
  for (let attempt = 1; attempt <= CHROME_START_TRIES; attempt += 1) {
    try {
      return await start({ ...options, ...where, timeout: CHROME_START_TIMEOUT });
    } catch (error) {
      failure = error;
      if (attempt < CHROME_START_TRIES) {
        console.warn(`Chrome did not start (try ${attempt} of ${CHROME_START_TRIES}), trying again: ${String(error).split("\n")[0]}`);
      }
    }
  }
  if (required) throw failure;
  return null;
}

/**
 * Chrome for a whole test file: started in a `beforeAll` of its own (within
 * `CHROME_START_BUDGET`), closed in an `afterAll`. Read `browser` in the
 * cases or in a later `beforeAll`: null where Chrome could not start
 * outside CI.
 */
export function chromeForFile(options: StartChromeOptions = {}): { readonly browser: Browser | null } {
  const state: { browser: Browser | null } = { browser: null };
  beforeAll(async () => {
    state.browser = await startChrome(options);
  }, CHROME_START_BUDGET);
  afterAll(async () => {
    await state.browser?.close();
  });
  return state;
}
