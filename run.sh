#!/usr/bin/env bash
set -euo pipefail

# Single-command launcher for the Revvault Waitlist full-stack project.
# Starts both the FastAPI backend and the Vite React frontend, and shuts
# both down cleanly on Ctrl+C (SIGINT / SIGTERM).

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
VENV_DIR="$BACKEND_DIR/.venv"

BACKEND_HOST="${BACKEND_HOST:-127.0.0.1}"
BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_HOST="${FRONTEND_HOST:-0.0.0.0}"
FRONTEND_PORT="${FRONTEND_PORT:-5173}"

BACKEND_PID=""
FRONTEND_PID=""
CLEANED_UP=0

cleanup() {
  local exit_code=$?
  if [[ "$CLEANED_UP" -eq 1 ]]; then
    return
  fi
  CLEANED_UP=1
  trap - INT TERM EXIT

  echo ""
  echo "Shutting down services..."

  if [[ -n "$FRONTEND_PID" ]] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null || true
    wait "$FRONTEND_PID" 2>/dev/null || true
  fi

  if [[ -n "$BACKEND_PID" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
    wait "$BACKEND_PID" 2>/dev/null || true
  fi

  exit "$exit_code"
}

trap cleanup INT TERM EXIT

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Error: '$1' is required but not installed." >&2
    exit 1
  fi
}

require_cmd python3
require_cmd node
require_cmd npm

# 1. Ensure backend virtual environment & dependencies
if [[ ! -x "$VENV_DIR/bin/uvicorn" ]]; then
  echo "[backend] Setting up Python virtual environment and dependencies..."
  if [[ ! -d "$VENV_DIR" ]]; then
    python3 -m venv "$VENV_DIR"
  fi
  "$VENV_DIR/bin/pip" install --upgrade pip >/dev/null
  "$VENV_DIR/bin/pip" install -r "$BACKEND_DIR/requirements.txt"
fi

# 2. Ensure frontend dependencies
if [[ ! -d "$FRONTEND_DIR/node_modules" ]]; then
  echo "[frontend] Installing npm dependencies..."
  npm install --prefix "$FRONTEND_DIR"
fi

# 3. Configure database URL if backend/.env is not set up yet
BACKEND_ENV=()
if [[ -f "$BACKEND_DIR/.env" ]]; then
  if grep -q "YOUR_PASSWORD\|YOUR_PROJECT_REF" "$BACKEND_DIR/.env"; then
    echo "Warning: backend/.env still contains placeholder Supabase credentials." >&2
    echo "         Update DATABASE_URL in backend/.env to connect to Supabase PostgreSQL." >&2
    exit 1
  fi
  echo "[backend] Using configuration from backend/.env"
elif [[ -n "${DATABASE_URL:-}" ]]; then
  echo "[backend] Using DATABASE_URL from current shell environment"
else
  echo "[backend] No backend/.env found — starting with local SQLite fallback (backend/waitlist_dev.db)."
  echo "          Copy backend/.env.example to backend/.env and set DATABASE_URL for Supabase PostgreSQL."
  BACKEND_ENV+=("DATABASE_URL=sqlite:///./waitlist_dev.db")
  BACKEND_ENV+=("AUTO_CREATE_TABLES=true")
fi

# Ensure CORS allows the local frontend URL when not overridden via .env
if [[ ! -f "$BACKEND_DIR/.env" ]] && [[ -z "${CORS_ORIGINS:-}" ]]; then
  BACKEND_ENV+=("CORS_ORIGINS=http://localhost:${FRONTEND_PORT},http://127.0.0.1:${FRONTEND_PORT}")
fi

# 4. Start FastAPI backend
echo "[backend] Starting FastAPI on http://${BACKEND_HOST}:${BACKEND_PORT} ..."
(
  cd "$BACKEND_DIR"
  if (( ${#BACKEND_ENV[@]} > 0 )); then
    exec env "${BACKEND_ENV[@]}" "$VENV_DIR/bin/uvicorn" app.main:app \
      --reload \
      --host "$BACKEND_HOST" \
      --port "$BACKEND_PORT"
  else
    exec "$VENV_DIR/bin/uvicorn" app.main:app \
      --reload \
      --host "$BACKEND_HOST" \
      --port "$BACKEND_PORT"
  fi
) &
BACKEND_PID=$!

# 5. Wait briefly for backend health endpoint before starting Vite
for _ in $(seq 1 60); do
  if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo "Error: Backend exited unexpectedly." >&2
    exit 1
  fi
  if python3 -c "import urllib.request; urllib.request.urlopen('http://${BACKEND_HOST}:${BACKEND_PORT}/api/health', timeout=1)" >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

# 6. Start Vite frontend
echo "[frontend] Starting Vite on http://${FRONTEND_HOST}:${FRONTEND_PORT} ..."
(
  cd "$FRONTEND_DIR"
  if [[ "$BACKEND_PORT" != "8000" ]] || [[ "$BACKEND_HOST" != "127.0.0.1" ]]; then
    exec env "VITE_API_BASE_URL=http://${BACKEND_HOST}:${BACKEND_PORT}" \
      npm run dev -- --host "$FRONTEND_HOST" --port "$FRONTEND_PORT"
  else
    exec npm run dev -- --host "$FRONTEND_HOST" --port "$FRONTEND_PORT"
  fi
) &
FRONTEND_PID=$!

echo ""
echo "=================================================="
echo "  REVVAULT Waitlist is running"
echo "--------------------------------------------------"
echo "  Frontend : http://${FRONTEND_HOST}:${FRONTEND_PORT}"
echo "  API Docs : http://${BACKEND_HOST}:${BACKEND_PORT}/docs"
echo "  Health   : http://${BACKEND_HOST}:${BACKEND_PORT}/api/health"
echo "--------------------------------------------------"
echo "  Press Ctrl+C to stop both servers."
echo "=================================================="
echo ""

# Exit cleanly if either child process terminates unexpectedly
wait -n "$BACKEND_PID" "$FRONTEND_PID"
