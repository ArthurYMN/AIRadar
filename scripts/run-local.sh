#!/bin/zsh
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export NODE_ENV=production
export PORT=3000
export HOSTNAME=0.0.0.0
cd /Users/arthur/myprojects/AIRadar
exec /opt/homebrew/bin/npm run start -- --hostname "$HOSTNAME" --port "$PORT"
