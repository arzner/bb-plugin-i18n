/**
 * Lets the worker's event loop turn before every test (#322).
 *
 * vitest's worker sends its task updates as RPC calls that time out after
 * 60 s, and it reads their answers only when its event loop turns.
 * Synchronous tests run back to back on promise microtasks, so the loop does
 * not turn between them: a file whose synchronous tests run for over 60 s in a
 * row (some do under host load) ends the run with `Timeout calling
 * "onTaskUpdate"`, though every test passed. Awaiting one `setImmediate`
 * before each test breaks up such runs: what is left without a turn is one
 * test with the hooks around it (a long synchronous `beforeAll` still
 * counts). A file's collection (its `describe` bodies, synchronous too) runs
 * before the task updates start.
 */
import { beforeEach } from "vitest";

// Taken before a test can fake the timers.
const { setImmediate } = globalThis;

beforeEach(() => new Promise<void>((resolve) => setImmediate(resolve)));
