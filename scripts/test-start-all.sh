#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SCRIPT_FILE="$ROOT_DIR/scripts/start-all.sh"

assert_contains() {
  local expected="$1"

  if ! grep -Fq "$expected" "$SCRIPT_FILE"; then
    echo "Expected start-all.sh to contain:"
    echo "  $expected"
    exit 1
  fi
}

assert_contains "start    Start all four projects and follow all logs (default)"
assert_contains "restart  Restart all managed processes and follow all logs"
assert_contains 'start_all "${follow_service:-all}"'
assert_contains 'restart_all "${follow_service:-all}"'
assert_contains 'tail -n 0 -f "$BACKEND_LOG" "$FRONT_ADMIN_LOG" "$FRONT_STUDENT_LOG" "$PY_AGENT_LOG"'
assert_contains 'tail -n 0 -f "$target"'

echo "start-all.sh defaults verified"
