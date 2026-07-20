#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$ROOT_DIR/logs"
PID_FILE="$LOG_DIR/start-all.pids"
UV_CACHE_DIR="$ROOT_DIR/.uv-cache"
MAVEN_REPO_DIR="$ROOT_DIR/.m2/repository"
LOCAL_ENV_FILE="$ROOT_DIR/.env.local"

BACKEND_DIR="$ROOT_DIR/apps/Qiming-IntelliLearn-Admin"
FRONT_ADMIN_DIR="$ROOT_DIR/apps/Qiming-IntelliLearn-Front-Admin"
FRONT_STUDENT_DIR="$ROOT_DIR/apps/Qiming-IntelliLearn-Front-Student"
PY_AGENT_DIR="$ROOT_DIR/apps/Qiming-IntelliLearn-Py-Agent"
BACKEND_LOG="$LOG_DIR/qiming-intellilearn-admin.log"
FRONT_ADMIN_LOG="$LOG_DIR/qiming-intellilearn-front-admin.log"
FRONT_STUDENT_LOG="$LOG_DIR/qiming-intellilearn-front-student.log"
PY_AGENT_LOG="$LOG_DIR/qiming-intellilearn-py-agent.log"

usage() {
  cat <<'EOF'
Usage:
  bash scripts/start-all.sh [start|stop|status|restart|logs] [service] [--follow service]

Commands:
  start    Start all four projects and follow all logs (default)
  stop     Stop all managed processes
  status   Show process status
  restart  Restart all managed processes and follow all logs
  logs     Tail service logs. Services: backend, front-admin, front-student, py-agent, all

Examples:
  bash scripts/start-all.sh
  bash scripts/start-all.sh logs backend
  bash scripts/start-all.sh start --follow backend
  bash scripts/start-all.sh restart --follow all
EOF
}

ensure_dir() {
  mkdir -p "$1"
}

check_command() {
  local cmd="$1"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Missing required command: $cmd"
    exit 1
  fi
}

check_path_exists() {
  local path="$1"
  local help_text="$2"
  if [[ ! -e "$path" ]]; then
    echo "$help_text"
    exit 1
  fi
}

load_local_env() {
  if [[ -f "$LOCAL_ENV_FILE" ]]; then
    set -a
    # shellcheck disable=SC1090
    source "$LOCAL_ENV_FILE"
    set +a
  fi
}

is_running() {
  local pid="$1"
  kill -0 "$pid" >/dev/null 2>&1
}

print_header() {
  echo "Qiming-IntelliLearn process manager"
  echo "Root: $ROOT_DIR"
  echo
}

start_process() {
  local name="$1"
  local workdir="$2"
  local log_file="$3"
  shift 3

  (
    cd "$workdir"
    if command -v setsid >/dev/null 2>&1; then
      nohup setsid "$@" >>"$log_file" 2>&1 < /dev/null &
    else
      nohup "$@" >>"$log_file" 2>&1 < /dev/null &
    fi
    disown "$!" >/dev/null 2>&1 || true
    echo $!
  )
}

append_pid() {
  local name="$1"
  local pid="$2"
  printf '%s|%s\n' "$name" "$pid" >>"$PID_FILE"
}

start_all() {
  local follow_service="${1:-}"

  print_header
  ensure_dir "$LOG_DIR"
  ensure_dir "$UV_CACHE_DIR"
  ensure_dir "$MAVEN_REPO_DIR"
  load_local_env

  check_command mvn
  check_command npm
  check_command uv

  check_path_exists "$FRONT_ADMIN_DIR/node_modules" \
    "Missing $FRONT_ADMIN_DIR/node_modules. Run: cd apps/Qiming-IntelliLearn-Front-Admin && npm install"
  check_path_exists "$FRONT_STUDENT_DIR/node_modules" \
    "Missing $FRONT_STUDENT_DIR/node_modules. Run: cd apps/Qiming-IntelliLearn-Front-Student && npm install"
  check_path_exists "$PY_AGENT_DIR/.venv" \
    "Missing $PY_AGENT_DIR/.venv. Run: cd apps/Qiming-IntelliLearn-Py-Agent && uv sync"

  if [[ -f "$PID_FILE" ]]; then
    local has_running=0
    while IFS='|' read -r existing_name existing_pid; do
      if [[ -n "${existing_pid:-}" ]] && is_running "$existing_pid"; then
        has_running=1
        break
      fi
    done <"$PID_FILE"

    if [[ "$has_running" -eq 1 ]]; then
      echo "Existing managed processes found. Stopping them before starting again ..."
      stop_all
      echo
    else
      echo "Removing stale PID file: $PID_FILE"
      rm -f "$PID_FILE"
    fi
  fi

  : >"$PID_FILE"

  echo "Starting Qiming-IntelliLearn-Py-Agent ..."
  local py_pid
  py_pid="$(start_process "Qiming-IntelliLearn-Py-Agent" "$PY_AGENT_DIR" "$PY_AGENT_LOG" env UV_CACHE_DIR="$UV_CACHE_DIR" uv run uvicorn app.main:app --host 127.0.0.1 --port 9000)"
  sleep 1
  if ! is_running "$py_pid"; then
    echo "Failed to start Qiming-IntelliLearn-Py-Agent. Check $PY_AGENT_LOG"
    rm -f "$PID_FILE"
    exit 1
  fi
  append_pid "Qiming-IntelliLearn-Py-Agent" "$py_pid"
  echo "Started Qiming-IntelliLearn-Py-Agent (PID: $py_pid)"

  echo "Starting Qiming-IntelliLearn-Admin ..."
  local backend_pid
  backend_pid="$(start_process "Qiming-IntelliLearn-Admin" "$BACKEND_DIR" "$BACKEND_LOG" mvn -Dmaven.repo.local="$MAVEN_REPO_DIR" spring-boot:run)"
  sleep 1
  if ! is_running "$backend_pid"; then
    echo "Failed to start Qiming-IntelliLearn-Admin. Check $BACKEND_LOG"
    stop_all >/dev/null 2>&1 || true
    exit 1
  fi
  append_pid "Qiming-IntelliLearn-Admin" "$backend_pid"
  echo "Started Qiming-IntelliLearn-Admin (PID: $backend_pid)"

  echo "Starting Qiming-IntelliLearn-Front-Admin ..."
  local front_admin_pid
  front_admin_pid="$(start_process "Qiming-IntelliLearn-Front-Admin" "$FRONT_ADMIN_DIR" "$FRONT_ADMIN_LOG" npm run dev -- --host 127.0.0.1 --port 5173)"
  sleep 1
  if ! is_running "$front_admin_pid"; then
    echo "Failed to start Qiming-IntelliLearn-Front-Admin. Check $FRONT_ADMIN_LOG"
    stop_all >/dev/null 2>&1 || true
    exit 1
  fi
  append_pid "Qiming-IntelliLearn-Front-Admin" "$front_admin_pid"
  echo "Started Qiming-IntelliLearn-Front-Admin (PID: $front_admin_pid)"

  echo "Starting Qiming-IntelliLearn-Front-Student ..."
  local front_student_pid
  front_student_pid="$(start_process "Qiming-IntelliLearn-Front-Student" "$FRONT_STUDENT_DIR" "$FRONT_STUDENT_LOG" npm run dev -- --host 127.0.0.1 --port 5174)"
  sleep 1
  if ! is_running "$front_student_pid"; then
    echo "Failed to start Qiming-IntelliLearn-Front-Student. Check $FRONT_STUDENT_LOG"
    stop_all >/dev/null 2>&1 || true
    exit 1
  fi
  append_pid "Qiming-IntelliLearn-Front-Student" "$front_student_pid"
  echo "Started Qiming-IntelliLearn-Front-Student (PID: $front_student_pid)"

  echo
  echo "All services started."
  echo "Logs directory: $LOG_DIR"
  echo "PID file: $PID_FILE"
  echo
  echo "URLs:"
  echo "  Backend:        http://127.0.0.1:8080/qiming-intellilearn-admin"
  echo "  Front Admin:    http://127.0.0.1:5173"
  echo "  Front Student:  http://127.0.0.1:5174"
  echo "  Python Agent:   http://127.0.0.1:9000/health"
  echo
  echo "View logs:"
  echo "  bash scripts/start-all.sh logs backend"
  echo "  bash scripts/start-all.sh logs all"

  if [[ -n "$follow_service" ]]; then
    echo
    echo "Following logs for: $follow_service"
    echo "Press Ctrl+C to stop following logs. Managed services will keep running."
    logs_all "$follow_service"
  fi
}

stop_all() {
  if [[ ! -f "$PID_FILE" ]]; then
    echo "PID file not found: $PID_FILE"
    echo "Nothing to stop."
    return 0
  fi

  local found_running=0
  while IFS='|' read -r name pid; do
    if [[ -z "${name:-}" || -z "${pid:-}" ]]; then
      continue
    fi

    if is_running "$pid"; then
      echo "Stopping $name (PID: $pid)"
      kill "$pid" >/dev/null 2>&1 || true
      found_running=1
    else
      echo "$name is not running (PID: $pid)"
    fi
  done <"$PID_FILE"

  rm -f "$PID_FILE"

  if [[ "$found_running" -eq 1 ]]; then
    echo "Stop signal sent."
  else
    echo "No running process found in PID file."
  fi
}

status_all() {
  print_header

  if [[ ! -f "$PID_FILE" ]]; then
    echo "PID file not found: $PID_FILE"
    echo "No managed process is currently recorded."
    return 0
  fi

  while IFS='|' read -r name pid; do
    if [[ -z "${name:-}" || -z "${pid:-}" ]]; then
      continue
    fi

    if is_running "$pid"; then
      echo "$name: RUNNING (PID: $pid)"
    else
      echo "$name: STOPPED (PID: $pid)"
    fi
  done <"$PID_FILE"
}

logs_all() {
  ensure_dir "$LOG_DIR"

  local service="${1:-backend}"
  local target=""

  case "$service" in
    backend)
      target="$BACKEND_LOG"
      ;;
    front-admin)
      target="$FRONT_ADMIN_LOG"
      ;;
    front-student)
      target="$FRONT_STUDENT_LOG"
      ;;
    py-agent)
      target="$PY_AGENT_LOG"
      ;;
    all)
      ;;
    *)
      echo "Unknown service: $service"
      echo "Supported services: backend, front-admin, front-student, py-agent, all"
      exit 1
      ;;
  esac

  if [[ "$service" == "all" ]]; then
    touch "$BACKEND_LOG" "$FRONT_ADMIN_LOG" "$FRONT_STUDENT_LOG" "$PY_AGENT_LOG"
    tail -n 0 -f "$BACKEND_LOG" "$FRONT_ADMIN_LOG" "$FRONT_STUDENT_LOG" "$PY_AGENT_LOG"
  else
    touch "$target"
    tail -n 0 -f "$target"
  fi
}

restart_all() {
  local follow_service="${1:-}"
  stop_all
  echo
  start_all "$follow_service"
}

main() {
  local command="${1:-start}"
  local arg2="${2:-}"
  local arg3="${3:-}"
  local follow_service=""

  if [[ "$arg2" == "--follow" ]]; then
    follow_service="${arg3:-backend}"
  elif [[ "$arg3" == "--follow" ]]; then
    follow_service="${4:-backend}"
  fi

  case "$command" in
    start)
      start_all "${follow_service:-all}"
      ;;
    stop)
      stop_all
      ;;
    status)
      status_all
      ;;
    restart)
      restart_all "${follow_service:-all}"
      ;;
    logs)
      logs_all "${2:-backend}"
      ;;
    -h|--help|help)
      usage
      ;;
    *)
      usage
      exit 1
      ;;
  esac
}

main "$@"
