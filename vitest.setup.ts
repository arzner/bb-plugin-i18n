/**
 * Lets the worker's event loop turn before every test (#322).
 *
 * vitest's worker sends its task updates as RPC calls that time out after
 * 60 s, and it reads their answers only when its event loop turns.
 * Synchronous tests run back to back on promise microtasks, so the loop does
 * not turn between them: a file whose synchronous tests run for over 60 s in a
 * row (some do under host load) ends the run with `Timeout calling
 * "onTaskUpdate"`, though every test passed. Awaiting one `setImmediate`
 * before each test bounds that stretch by the longest single test. A file's
 * collection (its `describe` bodies, synchronous too) needs no turn: the
 * worker waits for no answer then.
 */
import { beforeEach } from "vitest";

// Taken before a test can fake the timers.
const { setImmediate } = globalThis;

beforeEach(() => new Promise<void>((resolve) => setImmediate(resolve)));
