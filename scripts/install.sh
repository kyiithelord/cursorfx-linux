#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
UUID='cursorfx@local'
DEST="${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$UUID"

if [[ ! -r /etc/os-release ]]; then
    echo 'Cannot identify this Linux distribution.' >&2; exit 1
fi
source /etc/os-release
echo "Detected: ${PRETTY_NAME:-$ID}; session: ${XDG_SESSION_TYPE:-unknown}"
ARCH="$(uname -m)"
echo "Architecture: $ARCH"
if [[ "$ARCH" != x86_64 ]]; then
    echo 'Warning: only x86_64 has been targeted for this release.' >&2
fi
for command_name in gnome-shell gnome-extensions gjs glib-compile-schemas; do
    command -v "$command_name" >/dev/null || { echo "Missing dependency: $command_name" >&2; exit 1; }
done
if ! gjs -c "imports.gi.versions.Gtk='4.0'; imports.gi.versions.Adw='1'; imports.gi.Gtk; imports.gi.Adw" >/dev/null 2>&1; then
    echo 'GTK4 and Libadwaita GJS bindings are required.' >&2; exit 1
fi
SHELL_VERSION="$(gnome-shell --version | awk '{print $3}')"
echo "GNOME Shell: $SHELL_VERSION"
if [[ "$SHELL_VERSION" != 50.* ]]; then
    echo 'CursorFX targets GNOME Shell 50.x.' >&2; exit 1
fi
if [[ "${XDG_SESSION_TYPE:-}" != wayland ]]; then
    echo 'Warning: Wayland is the tested display server.' >&2
fi
"$ROOT_DIR/scripts/validate.sh"
mkdir -p "$DEST/schemas"
cp "$ROOT_DIR/extension.js" "$ROOT_DIR/prefs.js" "$ROOT_DIR/metadata.json" "$ROOT_DIR/stylesheet.css" "$DEST/"
cp -r "$ROOT_DIR/src" "$DEST/"
cp -r "$ROOT_DIR/assets" "$DEST/"
cp "$ROOT_DIR/schemas/"*.xml "$DEST/schemas/"
glib-compile-schemas --strict "$DEST/schemas"
if gnome-extensions info "$UUID" >/dev/null 2>&1 && gnome-extensions enable "$UUID"; then
    echo "CursorFX is enabled in GNOME settings. Log out and back in to load newly installed code."
    echo "Then open settings: gnome-extensions prefs $UUID"
else
    echo "Installed at $DEST. Log out and back in, then run: gnome-extensions enable $UUID"
fi
