#!/bin/bash
# Post-restart hook for HandsOn
# Add to PM2: pm2 start ecosystem.config.cjs --post-start-script integration/post-restart.sh
# Or call manually after a restart.

OPS_URL="${OPS_DASHBOARD_URL:-http://localhost:5180}"
HANDSON_DIR="${HANDSON_DIR:-/Users/iris/handson}"

# Get git info
cd "$HANDSON_DIR" 2>/dev/null || cd "$(dirname "$0")/.." 2>/dev/null
COMMIT_HASH=$(git rev-parse --short HEAD 2>/dev/null || echo "unknown")
COMMIT_MSG=$(git log -1 --pretty=%s 2>/dev/null || echo "unknown")

# Get PM2 restart count
RESTART_NUM=$(pm2 jlist 2>/dev/null | python3 -c "
import sys, json
try:
    procs = json.load(sys.stdin)
    for p in procs:
        if p.get('name') in ('handson', 'HandsOn'):
            print(p.get('pm2_env', {}).get('restart_time', 0))
            break
except: print(0)
" 2>/dev/null || echo "0")

# Determine trigger type
TRIGGERED_BY="${1:-auto-update}"

# Post to ops dashboard
curl -s -X POST "${OPS_URL}/api/webhook/restart" \
  -H "Content-Type: application/json" \
  -d "{
    \"restart_number\": ${RESTART_NUM},
    \"commit_hash\": \"${COMMIT_HASH}\",
    \"commit_message\": \"${COMMIT_MSG}\",
    \"triggered_by\": \"${TRIGGERED_BY}\"
  }" > /dev/null 2>&1

echo "Restart logged to ops dashboard (commit: ${COMMIT_HASH})"
