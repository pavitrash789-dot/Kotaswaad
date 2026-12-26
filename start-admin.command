#!/bin/bash
# Kota Swaad — Admin Operations Portal
# Double-click this file to start the Admin Portal (macOS)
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
  npm install || fail "npm install failed."
fi

# Free up port 4001 from any previously running instance
lsof -ti :4001 | xargs kill -9 2>/dev/null
sleep 1

echo ""
echo "  ========================================================"
echo "  🛡️   KOTA SWAAD ADMIN PORTAL IS RUNNING"
echo "  ========================================================"
echo ""
echo "  👉 Open in your browser:  http://localhost:4001"
echo "     Default ID: admin"
echo "     Password:   (check ADMIN_PASSWORD in your .env file)"
echo ""
echo "  Keep this window OPEN while managing orders."
echo "  Press Ctrl+C here to stop the admin server."
echo "  ========================================================"
echo ""

node admin/server.js || fail "Admin server failed to start (is port 4001 in use?)."

echo ""
echo "Admin server stopped."
read -n 1 -s -r -p "Press any key to close this window…"
