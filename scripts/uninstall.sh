#!/usr/bin/env bash
set -euo pipefail
UUID='cursorfx@local'
DEST="${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$UUID"
gnome-extensions disable "$UUID" 2>/dev/null || true
if [[ "${1:-}" == --reset-settings && -d "$DEST/schemas" ]]; then
    GSETTINGS_SCHEMA_DIR="$DEST/schemas" gsettings reset-recursively org.gnome.shell.extensions.cursorfx
    echo 'CursorFX settings reset.'
fi
if [[ -d "$DEST" && "$DEST" == */gnome-shell/extensions/"$UUID" ]]; then
    rm -rf -- "$DEST"
    echo "Removed $DEST"
else
    echo 'CursorFX extension is not installed.'
fi
echo 'Log out and back in if GNOME still lists the extension.'
