#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:3011}"

echo "Health:"
curl -sS "$BASE_URL/healthz" | jq .

echo "Admin login:"
curl -sS -X POST "$BASE_URL/api/admin/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@plxyground.local","password":"Internet2026@"}' | jq .

echo "Creator login (seed):"
curl -sS -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"sarahjohnson@plxyground.local","password":"Password1!"}' | jq .

