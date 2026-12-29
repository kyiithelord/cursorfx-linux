#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION="${CURSORFX_VERSION:-1.0.0}"
cd "$ROOT_DIR"
scripts/validate.sh
mkdir -p dist
STAGING="$(mktemp -d)"
trap 'rm -rf -- "$STAGING"' EXIT
mkdir -p "$STAGING/schemas"
cp extension.js prefs.js metadata.json stylesheet.css "$STAGING/"
cp -r src assets "$STAGING/"
cp schemas/*.xml "$STAGING/schemas/"
glib-compile-schemas --strict "$STAGING/schemas"
(cd "$STAGING" && zip -qr "$ROOT_DIR/dist/cursorfx@local.zip" .)
tar --exclude='./dist' --exclude='./.git' --exclude='./.agents' --exclude='./.aws' --exclude='./.codex' --exclude='./schemas/gschemas.compiled' -czf "dist/cursorfx-linux-$VERSION.tar.gz" .
echo "Created dist/cursorfx@local.zip and dist/cursorfx-linux-$VERSION.tar.gz"
