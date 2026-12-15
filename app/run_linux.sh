#!/usr/bin/env bash
# Local Linux launcher. No root privileges, no global Python installs.
set -euo pipefail
cd "$(dirname "$0")"
export PORT="${PORT:-8080}"
if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:"$PORT" -sTCP:LISTEN -t | grep -q '[0-9]'; then
  echo "Port $PORT is already occupied. Stop the existing server or choose another PORT." >&2
  exit 1
fi
if [ ! -x .venv/bin/python ]; then
  python3 -m venv .venv
fi
.venv/bin/python -m pip install -r requirements.txt
echo "Open http://localhost:$PORT in your browser. Press Ctrl+C to stop."
exec .venv/bin/python -m server.app
