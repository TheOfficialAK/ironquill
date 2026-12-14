#!/usr/bin/env bash
# The tools the release checks expect beside the repo (as on the sessions' machines): ESLint and espree for
# tools/police/lint330.mjs, Playwright and its Chromium for the browser checks. Installed in /opt/node-tools, which
# lint330.mjs looks in, and reached by the rest through NODE_PATH (set in .github/workflows/deploy.yml).
set -euo pipefail
DIR="${NODE_TOOLS:-/opt/node-tools}"
sudo mkdir -p "$DIR" && sudo chown "$(id -u):$(id -g)" "$DIR"
cat > "$DIR/package.json" <<'JSON'
{
  "name": "ironquill-check-tools",
  "private": true,
  "dependencies": {
    "eslint": "10.1.0",
    "playwright": "1.63.0"
  }
}
JSON
npm install --prefix "$DIR" --no-audit --no-fund --loglevel=error
# (14 Dec) the runner's own packages.microsoft.com source answers 403 at times, which fails apt-get update and with it the
# browser's system packages (two jobs lost so far); nothing here comes from it, so it is set aside, and the install is tried
# up to three times
sudo rm -f /etc/apt/sources.list.d/microsoft*.list /etc/apt/sources.list.d/microsoft*.sources || true
for i in 1 2 3; do "$DIR/node_modules/.bin/playwright" install --with-deps chromium && break; [ "$i" = 3 ] && exit 1; sleep 20; done
node -e "require('$DIR/node_modules/espree'); require('playwright'); console.log('Check tools ready')"
