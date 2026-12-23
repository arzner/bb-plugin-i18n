#!/usr/bin/env bash
# Runs a command that downloads (npm ci, an npm install) with a time limit per
# try and up to three tries, so that a fetch that fails or stalls costs a try,
# not the job (#121). When a try's time runs out, its whole process group gets
# SIGTERM, and SIGKILL 10 seconds later if it is still there.
#
#   bash .github/scripts/retry.sh <minutes per try> <command> [argument…]
#
# At most 3 × (minutes + 10 s) + 45 s of pauses: the step's timeout-minutes
# must be above that. Exit code: 0 once a try succeeds; otherwise the last
# try's (124 when its time ran out, 137 when it had to be killed).
set -uo pipefail

minutes=$1
shift
tries=3
status=0
for ((try = 1; try <= tries; try++)); do
  timeout --kill-after=10s "${minutes}m" "$@"
  status=$?
  [ "$status" = 0 ] && exit 0
  if ((try < tries)); then
    echo "::warning::$1 failed (exit $status) on try $try of $tries; trying again in $((try * 15)) s"
    sleep $((try * 15))
  fi
done
echo "::error::$1 failed $tries times (last exit $status)"
exit "$status"
