#!/usr/bin/env bash
set -euo pipefail

BASE="http://localhost:3011"

echo "Health:"
curl -sS "$BASE/healthz" || curl -sS "$BASE/"
echo

echo "Admin login:"
ADMIN_RESP=$(curl -sS -X POST "$BASE/api/admin/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@plxyground.local","password":"Internet2026@"}')
echo "$ADMIN_RESP"
ADMIN_TOKEN=$(echo "$ADMIN_RESP" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{try{const j=JSON.parse(d);console.log(j.token||'');}catch{console.log('');}})")

echo "Creator signup/login:"
CREATOR_EMAIL="smokecreator@plxyground.local"
curl -sS -X POST "$BASE/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Smoke Creator\",\"email\":\"$CREATOR_EMAIL\",\"password\":\"Password1!\",\"profile_slug\":\"smoke-creator\"}" || true
CREATOR_LOGIN=$(curl -sS -X POST "$BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$CREATOR_EMAIL\",\"password\":\"Password1!\"}")
echo "$CREATOR_LOGIN"
CREATOR_TOKEN=$(echo "$CREATOR_LOGIN" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{try{const j=JSON.parse(d);console.log(j.token||'');}catch{console.log('');}})")

echo "Create post with media:"
CREATE_RESP=$(curl -sS -X POST "$BASE/api/content" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CREATOR_TOKEN" \
  -d '{"title":"Smoke test post","body":"Full body for smoke test post","media_url":"https://images.unsplash.com/photo-1517649763962-0c623066013b","content_type":"image_story"}')
echo "$CREATE_RESP"

POST_ID=$(echo "$CREATE_RESP" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{try{const j=JSON.parse(d);console.log(j.id||'');}catch{console.log('');}})")

echo "Admin approve content:"
curl -sS -X PUT "$BASE/api/admin/content/$POST_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"is_published":1}'
echo

echo "Feed should show approved content:"
curl -sS "$BASE/api/content?limit=5"
echo

