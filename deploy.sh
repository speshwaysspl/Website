#!/usr/bin/env bash
# Deploy script for speshway.com — run this on the server after `git pull`.
#
# Order matters:
#   1. Install/build the frontend
#   2. Run the prerender step (backend/scripts/prerenderMeta.js) so
#      dist/__prerendered__/*.html exists BEFORE anything serves traffic —
#      otherwise every route silently falls back to the generic shell until
#      this runs (harmless, just loses the per-route title/canonical fix).
#   3. Install backend deps if package.json changed.
#
# No restart of the Node process is required for the prerender step alone —
# backend/index.js reads dist/__prerendered__/*.html fresh off disk on every
# request (see the SPA-fallback route), so a plain `npm run prerender` takes
# effect immediately. Only restart Node if backend/*.js itself changed.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$REPO_ROOT"

echo "==> Pulling latest code"
git pull

echo "==> Installing + building frontend"
cd "$REPO_ROOT/frontend"
npm install
npm run build

echo "==> Installing backend deps"
cd "$REPO_ROOT/backend"
npm install

echo "==> Prerendering per-route meta (title/description/canonical)"
npm run prerender

echo "==> Restarting backend (pm2)"
pm2 restart speshway-backend --update-env || pm2 start index.js --name speshway-backend

echo "==> Done. Verify with:"
echo "    curl -s https://speshway.com/projects | grep -o '<title>[^<]*</title>'"
