#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
python3 -m json.tool metadata.json >/dev/null
glib-compile-schemas --strict --dry-run schemas
if command -v gjs >/dev/null; then
    SCHEMA_TEST_DIR="$(mktemp -d)"
    trap 'rm -rf -- "$SCHEMA_TEST_DIR"' EXIT
    cp schemas/*.xml "$SCHEMA_TEST_DIR/"
    glib-compile-schemas --strict "$SCHEMA_TEST_DIR"
    GSETTINGS_BACKEND=memory GSETTINGS_SCHEMA_DIR="$SCHEMA_TEST_DIR" gjs -m tests/settings-smoke.js
fi
for script in scripts/*.sh; do bash -n "$script"; done
if command -v node >/dev/null; then
    while IFS= read -r file; do node --check "$file"; done < <(find . -path './dist' -prune -o -name '*.js' -print)
    for test_file in tests/*.test.js; do node "$test_file"; done
else
    echo 'Node.js unavailable; JavaScript syntax and unit tests skipped.'
fi
echo 'Validation passed.'
