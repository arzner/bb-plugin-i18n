/**
 * Keeps a Node process off the ports of the bb you work in (#346): every
 * TCP connection to one of them fails before it is made, at any address,
 * whatever makes it: fetch (also the next hop of a redirect, which fetch
 * follows by itself), http, a WebSocket.
 *
 * `cliEnv` of tools/livecheck-report.mjs loads it with --import (NODE_OPTIONS)
 * into every bb process a live check starts, the bb CLI and the throwaway bb
 * with the Node processes it starts in turn; the ports come from
 * GUARD_ENV. The live check guards its own process with `guardNet`. Agents
 * that are no Node programs (Claude Code, Codex) do not read NODE_OPTIONS;
 * what they reach is the throwaway bb's business, not the CLI's.
 */
import net from "node:net";

/** The variable with the ports to keep off, separated by commas. */
export const GUARD_ENV = "LIVECHECK_GUARDED_PORTS";

/** What a connection to a guarded port fails with. */
export const GUARD_CODE = "ELIVECHECKGUARD";

/** The ports of GUARD_ENV's value; throws on one that is no port, and on none. */
export function parseGuarded(value) {
  const ports = String(value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const port = Number(part);
      if (!/^\d+$/.test(part) || port < 1 || port > 65535) throw new Error(`${GUARD_ENV}: ${part} is no port`);
      return port;
    });
  if (!ports.length) throw new Error(`${GUARD_ENV}: no port`);
  return ports;
}

/** The port a call of net.Socket's connect asks for; null for a local socket (a path). */
function portOfConnect(args) {
  // net.connect hands its arguments over normalized: [options, callback].
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  if (first !== null && typeof first === "object") return first.path ? null : Number(first.port);
  if (typeof first === "number" || (typeof first === "string" && /^\d+$/.test(first))) return Number(first);
  return null;
}

/** The ports kept off, and net.Socket's own connect; null while there is no guard. */
let guarded = null;
let connect = null;

/**
 * Makes every connection of this process to one of `ports` fail with an
 * error (code GUARD_CODE) before it is made; a later call adds its ports.
 * Returns a function that takes the guard away (for tests).
 */
export function guardNet(ports) {
  if (!guarded) {
    guarded = new Set();
    connect = net.Socket.prototype.connect;
    const own = connect;
    net.Socket.prototype.connect = function guardedConnect(...args) {
      const port = portOfConnect(args);
      if (port !== null && guarded?.has(port)) {
        const error = Object.assign(new Error(`the live check keeps this process off port ${port}, the bb you work in`), {
          code: GUARD_CODE,
          port,
        });
        // As a refused connection would: after the caller has its listeners on.
        process.nextTick(() => this.destroy(error));
        return this;
      }
      return own.apply(this, args);
    };
  }
  for (const port of ports) guarded.add(port);
  return () => {
    if (!guarded) return;
    net.Socket.prototype.connect = connect;
    guarded = null;
    connect = null;
  };
}

// Loaded with --import into a process the live check starts (`cliEnv`):
// a GUARD_ENV that names no port stops it, rather than leave it unguarded.
if (process.env[GUARD_ENV] !== undefined) guardNet(parseGuarded(process.env[GUARD_ENV]));
