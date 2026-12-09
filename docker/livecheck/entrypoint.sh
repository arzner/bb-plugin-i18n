#!/bin/sh
# Entrypoint of the live check image (see tools/livecheck-docker.mjs, which
# passes the environment and mounts below). Starts as root with NET_ADMIN only
# to cut the container off from the host, then runs the check as the host user
# with no capabilities left.
#
#   /src                 the checkout, read-only
#   /out, /shots         report and marketplace screenshots, writable
#   LIVECHECK_UID/GID    the host user; files in /out belong to them
#   LIVECHECK_BLOCK      the host's addresses, separated by spaces
#
# Arguments go to tools/livecheck.mjs.
set -eu

say() { echo "[livecheck-docker] $*" >&2; }

[ "$(id -u)" = 0 ] || { say "the entrypoint must start as root"; exit 1; }
uid="${LIVECHECK_UID:?}"
gid="${LIVECHECK_GID:?}"

# 1. No way to the host. A port that is not published is still reachable at
#    any of the host's own addresses (the bb you work in listens on more than
#    127.0.0.1), so every one of them, and the gateway, gets an unreachable
#    route. Then each is probed: anything but "unreachable" stops the run.
gateway="$(ip -4 route show default | awk '{ print $3; exit }')"
blocked=""
for addr in ${LIVECHECK_BLOCK:-} $gateway; do
  case " $blocked " in *" $addr "*) continue ;; esac
  case "$addr" in
    *:*) ip -6 route add unreachable "$addr/128" 2>/dev/null || true ;;
    *) ip -4 route add unreachable "$addr/32" ;;
  esac
  blocked="$blocked $addr"
done
[ -n "$blocked" ] || { say "no host address to block"; exit 1; }
node --input-type=module - $blocked <<'EOF'
const { connect } = await import("node:net");
const results = await Promise.all(
  process.argv.slice(2).map(
    (host) =>
      new Promise((resolve) => {
        const socket = connect({ host, port: 38886, timeout: 3000 });
        const done = (outcome) => {
          socket.destroy();
          resolve([host, outcome]);
        };
        socket.on("connect", () => done("connected"));
        socket.on("timeout", () => done("timeout"));
        socket.on("error", (error) => done(error.code));
      }),
  ),
);
const open = results.filter(([, outcome]) => !["EHOSTUNREACH", "ENETUNREACH"].includes(outcome));
if (open.length) {
  console.error(`[livecheck-docker] the host is reachable: ${open.map((r) => r.join(" ")).join(", ")}`);
  process.exit(1);
}
console.error(`[livecheck-docker] host unreachable at ${results.length} addresses`);
EOF

# 2. The host user, so that the report belongs to them.
getent group "$gid" >/dev/null || groupadd -g "$gid" livecheck
getent passwd "$uid" >/dev/null || useradd -u "$uid" -g "$gid" -M -d /tmp/home -s /bin/sh livecheck
install -d -o "$uid" -g "$gid" /tmp/home /work /work/plugin

# Runs a command as the host user without any capability. `exec` cannot run a
# shell function, so the last step below spells it out.
drop='setpriv --clear-groups --inh-caps=-all --bounding-set=-all --no-new-privs'
as_user() { $drop --reuid="$uid" --regid="$gid" env HOME=/tmp/home "$@"; }

# 3. A writable copy of the checkout: installing a plugin from a path builds
#    its dist/ in place. Dependencies come from the image.
as_user sh -c 'tar -C /src --exclude=./node_modules --exclude=./dist --exclude=./.git \
  --exclude=./livecheck-report -cf - . | tar -C /work/plugin -xf -'
as_user ln -s /opt/livecheck/node_modules /work/plugin/node_modules

cd /work/plugin
exec $drop --reuid="$uid" --regid="$gid" env HOME=/tmp/home node tools/livecheck.mjs "$@"
