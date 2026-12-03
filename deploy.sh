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

# Non-interactive shells (GitHub Actions over SSH) don't load nvm, so load it here.
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "$NVM_DIR/nvm.sh"
fi
for d in /usr/local/bin /usr/bin "$HOME/.local/bin"; do case ":$PATH:" in *":$d:"*) ;; *) PATH="$PATH:$d";; esac; done
export PATH
command -v npm >/dev/null || { echo "npm not found on PATH ($PATH)"; exit 1; }
echo "==> Using node $(node -v), npm $(npm -v)"

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$REPO_ROOT"

echo "==> Pulling latest code"
git pull

if [ -n "${DIST_TGZ:-}" ] && [ -f "$DIST_TGZ" ]; then
  # CI already built the frontend (this server is too small for a Vite build).
  echo "==> Installing prebuilt frontend from $DIST_TGZ"
  rm -rf "$REPO_ROOT/frontend/dist.new"
  mkdir -p "$REPO_ROOT/frontend/dist.new"
  tar -xzf "$DIST_TGZ" -C "$REPO_ROOT/frontend/dist.new"
  test -f "$REPO_ROOT/frontend/dist.new/index.html" || { echo "Prebuilt dist has no index.html"; exit 1; }
  rm -rf "$REPO_ROOT/frontend/dist.old"
  [ -d "$REPO_ROOT/frontend/dist" ] && mv "$REPO_ROOT/frontend/dist" "$REPO_ROOT/frontend/dist.old"
  mv "$REPO_ROOT/frontend/dist.new" "$REPO_ROOT/frontend/dist"
  rm -rf "$REPO_ROOT/frontend/dist.old" "$(dirname "$DIST_TGZ")"
else
  echo "==> Installing + building frontend (local build)"
  cd "$REPO_ROOT/frontend"
  npm install
  npm run build
fi

echo "==> Installing backend deps"
cd "$REPO_ROOT/backend"
npm install

echo "==> Prerendering per-route meta (title/description/canonical)"
npm run prerender

echo "==> Restarting backend (pm2)"
if pm2 describe speshway-backend >/dev/null 2>&1; then
  pm2 restart speshway-backend --update-env
else
  # Process has a different name on this server: restart what is already running
  # instead of starting a second copy on the same port.
  pm2 restart all --update-env
fi
pm2 save >/dev/null 2>&1 || true

echo "==> Done. Verify with:"
echo "    curl -s https://speshway.com/projects | grep -o '<title>[^<]*</title>'"
