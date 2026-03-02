#!/usr/bin/env bash
set -euo pipefail

cd backend && npm start &
BACKEND_PID=$!

cd ../frontend && npm run web &
FRONTEND_PID=$!

cd ../admin-panel && npm start &
ADMIN_PID=$!

sleep 8

echo "Health check:"
curl -sS http://localhost:3011/healthz || curl -sS http://localhost:3011/ || true

echo
echo "Backend running on :3011 (pid $BACKEND_PID)"
echo "Frontend (Expo web) on :19006 (pid $FRONTEND_PID)"
echo "Admin panel on :3012 (pid $ADMIN_PID)"

