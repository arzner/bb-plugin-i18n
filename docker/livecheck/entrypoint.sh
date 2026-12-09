#!/bin/bash
# Entrypoint of the live check image (see tools/livecheck-docker.mjs, which
# passes the environment and mounts below). Starts as root with NET_ADMIN only
# to cut the container off from the host, then runs the check as the host user
# with no capabilities left.
#
#   /src                 the checkout, read-only
#   /out, /shots         report and marketplace screenshots, writable
#   LIVECHECK_UID/GID    the host user (0 with rootless Docker, where container
#                        root is the host user); files in /out belong to them
#   LIVECHECK_BLOCK      the host's addresses, separated by spaces
#   LIVECHECK_SCRIPT     what to run: tools/livecheck.mjs (default) or
#                        tools/livecheck-smoke.mjs (npm run livecheck:smoke)
#
# Arguments go to that script.
set -euo pipefail

say() { echo "[livecheck-docker] $*" >&2; }
fail() { say "$*"; exit 1; }

[ "$(id -u)" = 0 ] || fail "the entrypoint must start as root"
uid="${LIVECHECK_UID:?}"
gid="${LIVECHECK_GID:?}"
script="${LIVECHECK_SCRIPT:-tools/livecheck.mjs}"
case "$script" in
  tools/livecheck.mjs | tools/livecheck-smoke.mjs) ;;
  *) fail "LIVECHECK_SCRIPT: $script is not a script of the live check" ;;
esac

# 1. No way to the host. A port that is not published is still reachable at
#    any of the host's own addresses (the bb you work in may listen on more
#    than 127.0.0.1). Nothing below sends a packet to the host.
#
#    a. The bb you work in, at whatever address the container might reach it:
#       outgoing TCP to its ports (38886, host daemon 38887) is rejected. The
#       IPv6 rules go in whenever the kernel has IPv6, even with no address
#       yet, so an address that comes later is covered too. The throwaway bb
#       uses 39886, so nothing else needs these ports.
iptables -A OUTPUT -p tcp --dport 38886:38887 -j REJECT --reject-with tcp-reset
ipv6=0
if [ -e /proc/net/if_inet6 ]; then
  ipv6=1
  ip6tables -A OUTPUT -p tcp --dport 38886:38887 -j REJECT --reject-with tcp-reset
  # Link-local addresses of the host are reachable on the bridge without a route.
  ip6tables -A OUTPUT -d fe80::/10 -p tcp -j REJECT --reject-with tcp-reset
  ip6tables -A OUTPUT -d fe80::/10 -p udp -j REJECT
fi

#    b. Every other service of the host: each of its addresses and the gateway
#       get an unreachable route.
gateway="$(ip -4 route show default | awk '{ print $3; exit }')"
blocked=()
for addr in ${LIVECHECK_BLOCK:-} $gateway; do
  case " ${blocked[*]} " in *" $addr "*) continue ;; esac
  case "$addr" in
    *:*) [ "$ipv6" = 1 ] || continue; ip -6 route add unreachable "$addr/128" ;;
    *) ip -4 route add unreachable "$addr/32" ;;
  esac
  blocked+=("$addr")
done
[ "${#blocked[@]}" -gt 0 ] || fail "no host address to block"

#    c. Check both without contacting the host: the kernel must refuse a route
#       to every host address, and a connection to a listener on 38886 and
#       38887 inside the container must be refused (the rules apply to
#       loopback too), over IPv4 and, where the loopback has it, IPv6.
for addr in "${blocked[@]}"; do
  if answer="$(ip route get "$addr" 2>&1)"; then fail "the host is routable at $addr: $answer"; fi
  case "$answer" in *"No route to host"* | *unreachable*) ;; *) fail "unexpected route to $addr: $answer" ;; esac
done
node --input-type=module - "$ipv6" <<'EOF'
const { createServer, connect } = await import("node:net");
const hosts = process.argv[2] === "1" ? ["127.0.0.1", "::1"] : ["127.0.0.1"];
const failures = [];
for (const host of hosts) {
  for (const port of [38886, 38887]) {
    const server = createServer();
    const listening = await new Promise((resolve) => {
      server.once("listening", () => resolve(true));
      server.once("error", (error) => resolve(error.code));
      server.listen(port, host);
    });
    // No IPv6 on the loopback: nothing in the container can use IPv6.
    if (listening === "EADDRNOTAVAIL" && host === "::1") break;
    if (listening !== true) {
      failures.push(`${host}:${port} cannot listen (${listening})`);
      continue;
    }
    const outcome = await new Promise((resolve) => {
      const socket = connect({ host, port, timeout: 3000 });
      const done = (value) => {
        socket.destroy();
        resolve(value);
      };
      socket.on("connect", () => done("connected"));
      socket.on("timeout", () => done("timeout"));
      socket.on("error", (error) => done(error.code));
    });
    server.close();
    if (outcome !== "ECONNREFUSED") failures.push(`${host}:${port} ${outcome}`);
  }
}
if (failures.length) {
  console.error(`[livecheck-docker] ports of the working bb not blocked: ${failures.join(", ")}`);
  process.exit(1);
}
EOF
say "host unreachable at ${#blocked[@]} addresses, ports 38886-38887 blocked$([ "$ipv6" = 1 ] && echo ' (IPv4 and IPv6)')"

# 2. The host user, so that the report belongs to them.
getent group "$gid" >/dev/null || groupadd -g "$gid" livecheck
getent passwd "$uid" >/dev/null || useradd -u "$uid" -g "$gid" -M -d /tmp/home -s /bin/sh livecheck
install -d -o "$uid" -g "$gid" /tmp/home /work /work/plugin

# Runs a command as the host user without any capability (the routes and
# rules above can no longer change).
as_user() {
  setpriv --reuid="$uid" --regid="$gid" --clear-groups \
    --inh-caps=-all --bounding-set=-all --no-new-privs \
    env HOME=/tmp/home "$@"
}

# 3. A writable copy of the checkout: installing a plugin from a path builds
#    its dist/ in place. Dependencies come from the image.
as_user bash -o pipefail -c 'tar -C /src --exclude=./node_modules --exclude=./dist --exclude=./.git \
  --exclude='./livecheck-report*' -cf - . | tar -C /work/plugin -xf -'
as_user ln -s /opt/livecheck/node_modules /work/plugin/node_modules

cd /work/plugin
# `exec` needs a program, not the function: the same command spelled out.
exec setpriv --reuid="$uid" --regid="$gid" --clear-groups \
  --inh-caps=-all --bounding-set=-all --no-new-privs \
  env HOME=/tmp/home node "$script" "$@"
