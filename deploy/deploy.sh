#!/usr/bin/env bash
# Run from the project root (Git Bash): bash deploy/deploy.sh
set -euo pipefail

SERVER=root@2.28.79.172
KEY=$HOME/.ssh/id_hetzner
APP=/var/www/kadernictvo.mesiarm.sk

yarn encore production

# Tracked and new files (never .env.local) plus the built assets.
{ git ls-files -co --exclude-standard | while read -r f; do [ -e "$f" ] && echo "$f"; done; find public/build -type f; } |
    tar -czf - -T - |
    ssh -i "$KEY" "$SERVER" "mkdir -p $APP && cd $APP && rm -rf assets config migrations src templates translations public/build && tar -xzf - && bash deploy/server-setup.sh"
