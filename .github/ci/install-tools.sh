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
"$DIR/node_modules/.bin/playwright" install --with-deps chromium
node -e "require('$DIR/node_modules/espree'); require('playwright'); console.log('Check tools ready')"
