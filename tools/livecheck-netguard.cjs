"use strict";
/**
 * Keeps a Node process off the ports of the bb you work in (#346): every
 * TCP connection to one of them fails before it is made, at any address,
 * whatever makes it: fetch (also the next hop of a redirect, which fetch
 * follows by itself), http, https, a WebSocket.
 *
 * `guardEnv` of tools/livecheck-report.mjs preloads it with --require
 * (NODE_OPTIONS) into every Node process a live check starts: the bb CLI,
 * the throwaway bb and the Node processes it starts in turn, npm; the
 * ports come from GUARD_ENV. --require, not --import: only that reaches a
 * worker thread that runs CommonJS code (bb has some), and a CommonJS file
 * loads on every Node. A process that sets NODE_OPTIONS of its own for a
 * child leaves that child without it. Agents that are no Node programs
 * (Claude Code, Codex) do not read NODE_OPTIONS. The live check guards its
 * own process with `guardNet`.
 */
const net = require("node:net");

/** The variable with the ports to keep off, separated by commas. */
const GUARD_ENV = "LIVECHECK_GUARDED_PORTS";

/** What a connection to a guarded port fails with. */
const GUARD_CODE = "ELIVECHECKGUARD";

/** The ports of GUARD_ENV's value; throws on one that is no port, and on none. */
function parseGuarded(value) {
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

/**
 * The port a call of net.Socket's connect asks for, as Node reads it
 * (net's normalizeArgs and validatePort: `Number` of a string, so " 38886 "
 * and "0x97e6" are 38886 too); null for a local socket (a path, which is a
 * string that is no number).
 */
function portOfConnect(args) {
  // net.connect hands its arguments over normalized: [options, callback].
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  // A path makes it a local socket where it is truthy, as in net.Socket's connect.
  if (first !== null && typeof first === "object") return first.path ? null : Number(first.port);
  const port = Number(first);
  return typeof first === "number" || (typeof first === "string" && port >= 0) ? port : null;
}

/** The ports kept off, and net.Socket's own connect; null while there is no guard. */
let guarded = null;
let connect = null;

/**
 * Makes every connection of this process to one of `ports` fail with an
 * error (code GUARD_CODE) before it is made; a later call adds its ports.
 * Returns a function that takes the guard away (for tests).
 */
function guardNet(ports) {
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

module.exports = { GUARD_CODE, GUARD_ENV, guardNet, parseGuarded, portOfConnect };

// Preloaded into a process the live check starts (`guardEnv`): a GUARD_ENV
// that names no port stops it, rather than leave it unguarded.
if (process.env[GUARD_ENV] !== undefined) guardNet(parseGuarded(process.env[GUARD_ENV]));
