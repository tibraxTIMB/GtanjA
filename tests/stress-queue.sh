#!/usr/bin/env bash
# Run independent Chromium scenarios with an eight-minute cooldown, even after a failure. No deployment.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
log_dir="${1:-/tmp/gtanja-stress}"
mkdir -p "$log_dir" || exit 1
exec 9>"$log_dir/queue.lock"
flock -n 9 || { echo 'A stress queue already owns this log directory.' >&2; exit 73; }
failures=0
runs=0
run() {
  local name="$1" code=0
  shift
  if (( runs > 0 )); then
    printf '%s Cooldown: 480 seconds after previous run\n' "$(date -Is)" | tee -a "$log_dir/index.log"
    sleep 480
  fi
  ((runs+=1))
  printf '%s START %s\n' "$(date -Is)" "$name" | tee -a "$log_dir/index.log"
  timeout --kill-after=10s "${STRESS_TEST_TIMEOUT:-600s}" "$@" >"$log_dir/$name.log" 2>&1 || code=$?
  printf '%s END %s %d\n' "$(date -Is)" "$name" "$code" | tee -a "$log_dir/index.log"
  if (( code != 0 )); then ((failures+=1)); fi
}

printf '%s BUILD %s\n' "$(date -Is)" "$(git rev-parse HEAD)" | tee -a "$log_dir/index.log"
run bosruta env SIDE_ONLY=bos node tests/stress-side-missions.mjs
run elk env NPC_ONLY=special node tests/stress-npc.mjs
run entry node tests/christmas-entry.mjs
run campaign env CAMPAIGN_FAST=1 node tests/stress-campaign.mjs
run world node tests/stress-world.mjs
(( failures == 0 ))
