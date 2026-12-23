#!/usr/bin/env bash
# Runs a command that downloads (npm ci, an npm install) with a time limit per
# try and up to three tries, so that a fetch that fails or stalls costs a try,
# not the job (#121). The time limit ends the command's whole process group.
#
#   bash .github/scripts/retry.sh <minutes per try> <command> [argument…]
#
# Exit code: 0 once a try succeeds; otherwise the last try's (124 when its
# time ran out).
set -uo pipefail

minutes=$1
shift
tries=3
status=0
for ((try = 1; try <= tries; try++)); do
  timeout --kill-after=20s "${minutes}m" "$@"
  status=$?
  [ "$status" = 0 ] && exit 0
  if ((try < tries)); then
    echo "::warning::$1 failed (exit $status) on try $try of $tries; trying again in $((try * 15)) s"
    sleep $((try * 15))
  fi
done
echo "::error::$1 failed $tries times (last exit $status)"
exit "$status"
