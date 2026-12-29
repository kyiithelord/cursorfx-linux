#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
python3 -m json.tool metadata.json >/dev/null
glib-compile-schemas --strict --dry-run schemas
for script in scripts/*.sh; do bash -n "$script"; done
if command -v node >/dev/null; then
    while IFS= read -r file; do node --check "$file"; done < <(find . -path './dist' -prune -o -name '*.js' -print)
    for test_file in tests/*.test.js; do node "$test_file"; done
else
    echo 'Node.js unavailable; JavaScript syntax and unit tests skipped.'
fi
echo 'Validation passed.'
