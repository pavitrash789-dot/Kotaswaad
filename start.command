#!/bin/bash
# Kota Swaad — double-click this file to start the app (macOS)
cd "$(dirname "$0")" || exit 1

fail () {
  echo ""
  echo "⚠️  ERROR: $1"
  echo ""
  read -n 1 -s -r -p "Press any key to close this window…"
  exit 1
}

command -v node >/dev/null 2>&1 || fail "Node.js is not installed. Install it from https://nodejs.org and run this again."

if [ ! -d node_modules ]; then
  echo "Installing dependencies (first run only, ~30s)…"
  npm install || fail "npm install failed. Check your internet connection."
fi

if [ ! -f dist/index.html ]; then
  echo "Building frontend…"
  npm run build || fail "Build failed."
fi

# Free up ports 4000 and 4001 from any previously running instances
lsof -ti :4000 | xargs kill -9 2>/dev/null
lsof -ti :4001 | xargs kill -9 2>/dev/null
sleep 1

echo ""
echo "  ========================================================"
echo "  ✅  KOTA SWAAD IS RUNNING"
echo "  ========================================================"
echo ""
echo "  👉 Customer Website :  http://localhost:4000"
echo "  👉 Admin Portal     :  http://localhost:4001"
echo "     (Admin ID: admin | Password in .env)"
echo ""
echo "  Keep this window OPEN while using the sites."
echo "  Press Ctrl+C here to stop both servers."
echo "  ========================================================"
echo ""

node admin/server.js &
ADMIN_PID=$!

trap 'kill $ADMIN_PID 2>/dev/null; exit 0' EXIT INT TERM
node server/index.js || fail "Server failed to start."

echo ""
echo "Server stopped."
read -n 1 -s -r -p "Press any key to close this window…"
