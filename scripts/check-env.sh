#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

BACKEND_DIR="$ROOT_DIR/apps/Qiming-IntelliLearn-Admin"
FRONT_ADMIN_DIR="$ROOT_DIR/apps/Qiming-IntelliLearn-Front-Admin"
FRONT_STUDENT_DIR="$ROOT_DIR/apps/Qiming-IntelliLearn-Front-Student"
PY_AGENT_DIR="$ROOT_DIR/apps/Qiming-IntelliLearn-Py-Agent"

FAILURES=0
WARNINGS=0

pass() {
  echo "[PASS] $1"
}

warn() {
  echo "[WARN] $1"
  WARNINGS=$((WARNINGS + 1))
}

fail() {
  echo "[FAIL] $1"
  FAILURES=$((FAILURES + 1))
}

check_command() {
  local cmd="$1"
  if command -v "$cmd" >/dev/null 2>&1; then
    pass "Command available: $cmd ($(command -v "$cmd"))"
  else
    fail "Missing command: $cmd"
  fi
}

check_dir() {
  local path="$1"
  local label="$2"
  if [[ -d "$path" ]]; then
    pass "$label exists: $path"
  else
    fail "$label missing: $path"
  fi
}

check_file() {
  local path="$1"
  local label="$2"
  if [[ -f "$path" ]]; then
    pass "$label exists: $path"
  else
    fail "$label missing: $path"
  fi
}

check_python_version() {
  if ! command -v python3 >/dev/null 2>&1; then
    fail "python3 is not installed"
    return
  fi

  local version
  version="$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')"
  if [[ "$version" == "3.11" || "$version" == "3.12" ]]; then
    pass "python3 version is compatible: $version"
  else
    fail "python3 version is $version, but Qiming-IntelliLearn-Py-Agent requires 3.11 or 3.12"
  fi
}

check_env_value() {
  local file="$1"
  local key="$2"

  if [[ ! -f "$file" ]]; then
    fail "Env file missing: $file"
    return
  fi

  local line
  line="$(rg -n "^${key}=" "$file" -m 1 || true)"
  if [[ -z "$line" ]]; then
    fail "Missing key in $(basename "$file"): $key"
    return
  fi

  local value="${line#*=}"
  if [[ -z "$value" ]]; then
    fail "Empty value in $(basename "$file"): $key"
    return
  fi

  if [[ "$value" == replace-with-* || "$value" == your_* || "$value" == change-me* ]]; then
    fail "Placeholder value in $(basename "$file"): $key"
    return
  fi

  pass "Configured in $(basename "$file"): $key"
}

check_port() {
  local port="$1"
  local label="$2"
  if lsof -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
    warn "Port $port is already in use ($label)"
  else
    pass "Port $port is available ($label)"
  fi
}

print_section() {
  echo
  echo "== $1 =="
}

main() {
  echo "Checking Qiming-IntelliLearn environment"
  echo "Root: $ROOT_DIR"

  print_section "Commands"
  check_command java
  check_command mvn
  check_command node
  check_command npm
  check_command python3
  check_command uv
  check_command lsof

  print_section "Python Version"
  check_python_version

  print_section "Project Files"
  check_file "$BACKEND_DIR/pom.xml" "Backend pom.xml"
  check_file "$FRONT_ADMIN_DIR/package.json" "Front admin package.json"
  check_file "$FRONT_STUDENT_DIR/package.json" "Front student package.json"
  check_file "$PY_AGENT_DIR/pyproject.toml" "Python agent pyproject.toml"

  print_section "Installed Dependencies"
  check_dir "$FRONT_ADMIN_DIR/node_modules" "Front admin node_modules"
  check_dir "$FRONT_STUDENT_DIR/node_modules" "Front student node_modules"
  check_dir "$PY_AGENT_DIR/.venv" "Python agent virtual environment"

  print_section "Environment Files"
  check_file "$BACKEND_DIR/.env" "Backend .env"
  check_file "$FRONT_ADMIN_DIR/.env" "Front admin .env"
  check_file "$FRONT_STUDENT_DIR/.env" "Front student .env"
  check_file "$PY_AGENT_DIR/.env" "Python agent .env"

  print_section "Critical Backend Keys"
  check_env_value "$BACKEND_DIR/.env" "SPRING_DATASOURCE_URL"
  check_env_value "$BACKEND_DIR/.env" "SPRING_DATASOURCE_USERNAME"
  check_env_value "$BACKEND_DIR/.env" "SPRING_DATASOURCE_PASSWORD"
  check_env_value "$BACKEND_DIR/.env" "SPRING_DATA_REDIS_HOST"
  check_env_value "$BACKEND_DIR/.env" "SPRING_DATA_REDIS_PASSWORD"
  check_env_value "$BACKEND_DIR/.env" "QIMING_INTELLILEARN_YEEPAY_PARENT_MERCHANT_NO"
  check_env_value "$BACKEND_DIR/.env" "QIMING_INTELLILEARN_YEEPAY_MERCHANT_NO"
  check_env_value "$BACKEND_DIR/.env" "QIMING_INTELLILEARN_MOCK_INTERVIEW_REALTIME_TOKEN_SECRET"

  print_section "Critical Python Agent Keys"
  check_env_value "$PY_AGENT_DIR/.env" "ARK_API_KEY"
  check_env_value "$PY_AGENT_DIR/.env" "ARK_BASE_URL"
  check_env_value "$PY_AGENT_DIR/.env" "ARK_MODEL"
  check_env_value "$PY_AGENT_DIR/.env" "QWEN_API_KEY"
  check_env_value "$PY_AGENT_DIR/.env" "QWEN_BASE_URL"
  check_env_value "$PY_AGENT_DIR/.env" "QWEN_MODEL"
  check_env_value "$PY_AGENT_DIR/.env" "KB_API_KEY"
  check_env_value "$PY_AGENT_DIR/.env" "KB_BASE_URL"
  check_env_value "$PY_AGENT_DIR/.env" "KB_SERVICE_RESOURCE_ID"
  check_env_value "$PY_AGENT_DIR/.env" "MILVUS_URI"

  print_section "Frontend API Targets"
  check_env_value "$FRONT_ADMIN_DIR/.env" "VITE_API_BASE_URL"
  check_env_value "$FRONT_ADMIN_DIR/.env" "VITE_API_SIGN_PATH_PREFIX"
  check_env_value "$FRONT_STUDENT_DIR/.env" "VITE_API_BASE_URL"
  check_env_value "$FRONT_STUDENT_DIR/.env" "VITE_API_SIGN_PATH_PREFIX"

  print_section "Ports"
  check_port 8080 "Qiming-IntelliLearn-Admin"
  check_port 5173 "Qiming-IntelliLearn-Front-Admin"
  check_port 5174 "Qiming-IntelliLearn-Front-Student"
  check_port 9000 "Qiming-IntelliLearn-Py-Agent"

  print_section "Summary"
  echo "Failures: $FAILURES"
  echo "Warnings: $WARNINGS"

  if [[ "$FAILURES" -gt 0 ]]; then
    exit 1
  fi
}

main "$@"
