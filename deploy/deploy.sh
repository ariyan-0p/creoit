#!/usr/bin/env bash
# One-command update: ships the current project to the server, builds it there,
# and reloads it with zero hand-holding.
#
#   bash deploy/deploy.sh
#
# Needs the dedicated key at ~/.ssh/creoit_vps (added once in Hostinger).
set -euo pipefail

HOST="${CREOIT_HOST:-187.126.119.197}"
USER_AT="root@${HOST}"
KEY="${CREOIT_KEY:-$HOME/.ssh/creoit_vps}"
SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -o BatchMode=yes)

cd "$(dirname "$0")/.."

echo "▸ checking the build locally first…"
npx next build >/dev/null

echo "▸ uploading…"
tar czf - \
  --exclude=node_modules --exclude=.next --exclude=.git --exclude=.vercel --exclude=.claude \
  --exclude=./creoit-api --exclude=./creoit-admin --exclude=./creoit-mobile --exclude=./creoit-signing --exclude=Creoit_Transparent_Icons --exclude=Creoit_Transparent_Icons --exclude="All logos" --exclude=ClashDisplay_Complete --exclude=MONIQA_v.1.0 --exclude="*.log" . \
  | "${SSH[@]}" "$USER_AT" 'mkdir -p /var/www/creoit && tar xzf - -C /var/www/creoit'

echo "▸ building on the server and reloading…"
"${SSH[@]}" "$USER_AT" 'cd /var/www/creoit \
  && export NEXT_TELEMETRY_DISABLED=1 BRANDS_API_URL=http://127.0.0.1:4000 \
  && npm ci --no-audit --no-fund >/dev/null \
  && rm -rf .next/cache \
  && npm run build >/dev/null \
  && pm2 startOrReload deploy/ecosystem.config.cjs --update-env \
  && pm2 save >/dev/null \
  && sleep 2 && curl -s -o /dev/null -w "site answers: HTTP %{http_code}\n" http://127.0.0.1:3000/ \
  && for i in $(seq 1 15); do \
       css=$(curl -s http://127.0.0.1:3000/ | grep -o "/_next/static/chunks/[A-Za-z0-9_-]*\.css" | head -1); \
       if [ -n "$css" ] && [ -f ".next/${css#/_next/}" ]; then echo "the served page matches the new build"; break; fi; \
       echo "waiting for the served page to match the new build..."; \
       [ "$i" = 4 ] && pm2 restart creoit >/dev/null; \
       sleep 4; \
     done'

echo "✓ live."
