#!/bin/zsh
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
cd /Users/arthur/myprojects/AIRadar
/opt/homebrew/bin/npm install
/opt/homebrew/bin/npm run build
launchctl kickstart -k gui/501/com.airadar.local
