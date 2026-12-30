# CursorFX Linux

CursorFX Linux is a local GNOME Shell 50 extension for a colored cursor outline and a fading movement trail. It includes click ripples for events delivered to GNOME Shell, a GTK4 and Libadwaita preferences window, keyboard shortcuts, Quick Settings, and six presets. It is MIT licensed and makes no network requests.

![CursorFX icon](assets/icon.svg)

## Screenshots

Preferences window (current size and dark color scheme):

### General

![CursorFX preferences, General page: desktop effects and keyboard shortcuts](assets/prefs-general.png)

### Cursor Highlight

![CursorFX preferences, Cursor Highlight page: circle color, radius, thickness, and opacity](assets/prefs-cursor-highlight.png)

### Mouse Trail

![CursorFX preferences, Mouse Trail page: trail color, length, thickness, fade, and smoothness](assets/prefs-mouse-trail.png)

### Click Effects

![CursorFX preferences, Click Effects page: ripple colors per mouse button](assets/prefs-click-effects.png)

### Presets

![CursorFX preferences, Presets page: built-in and custom presets](assets/prefs-presets.png)

## Requirements

- Ubuntu or another Linux distribution running GNOME Shell **50.x** on Wayland, x86_64
- GJS, GTK4, Libadwaita, `glib-compile-schemas`, and `gnome-extensions`
- No root privileges for installation

The extension is specifically targeted at GNOME Shell 50.1. GNOME Shell extensions run inside the compositor, so they can read the pointer position over native and XWayland application windows. CursorFX does not replace the system cursor or intercept application input.

## Install

```bash
git clone git@github.com:kyiithelord/cursorfx-linux.git
cd cursorfx-linux
./scripts/install.sh
```

On GNOME Shell 50 Wayland, a new installation or code update requires a **full logout and login** before Shell discovers or reloads CursorFX. Opening a new terminal or running `gnome-extensions enable` again does not reload JavaScript already held in memory. Then run:

```bash
gnome-extensions enable cursorfx@local
gnome-extensions prefs cursorfx@local
```

On Wayland, do not use Alt+F2 then `r` to restart GNOME Shell.

## Configure

The preferences window has General, Cursor Highlight, Mouse Trail, Click Effects, Presets, and About pages. Changes persist in GSettings and apply immediately to the running extension. Monitor coverage can include all monitors or only the primary monitor. The preview draws local effects while the global effects are disabled; when enabled, the Shell overlay provides the visual preview over the preferences window.

Default shortcuts are Super+Shift+C (all effects), Super+Shift+H (highlight), Super+Shift+T (trail), and Super+Shift+P (preferences). Change or clear them on the General page. A shortcut already used by the desktop can fail registration; check the GNOME Shell journal if it does not work.

Six built-in presets are available in the Presets page and Quick Settings. Custom presets can be saved, renamed, deleted, imported, and exported as JSON. Imported files are limited to 64 KiB and validated before changes apply.

Performance modes set pointer sampling and animation intervals to approximately 30, 60, or 120 updates per second. Actual frame rate depends on Shell scheduling and hardware. No performance benchmark is claimed.

## Turn effects off or back on

To hide the current circle and trail immediately while keeping CursorFX installed:

```bash
gnome-extensions disable cursorfx@local
```

To show the effects again:

```bash
gnome-extensions enable cursorfx@local
```

You can also use the **Enable CursorFX** switch on the General preferences page or the default **Super+Shift+C** shortcut. To hide only one effect, turn off **Show circle** on Cursor Highlight or **Show trail** on Mouse Trail.

## Click effect limitation

GNOME Shell's stage receives mouse button events over its own UI, but Wayland clients receive clicks on their own windows directly. CursorFX therefore shows click ripples on Shell surfaces and in its local preferences preview when global effects are disabled. It cannot show click ripples for **every click inside arbitrary application windows** using the available GNOME Shell 50 extension APIs without invasive input interception. Pointer outline and trail do work over application windows.

## Build and validate

```bash
./scripts/validate.sh
./scripts/package.sh
```

The package script produces `dist/cursorfx@local.zip` for GNOME Extensions and `dist/cursorfx-linux-1.0.0.tar.gz` for a source release. The ZIP contains compiled GSettings schemas. CI runs syntax, schema, GSettings, renderer, and preset validation tests and builds both artifacts. A version tag triggers the GitHub release workflow.

## Debug

```bash
gnome-extensions info cursorfx@local
gnome-extensions list --enabled
journalctl --user -b | grep -i cursorfx
GSETTINGS_SCHEMA_DIR="$HOME/.local/share/gnome-shell/extensions/cursorfx@local/schemas" gsettings list-recursively org.gnome.shell.extensions.cursorfx
```

If the extension is missing immediately after installation, log out and back in, then enable it. If a shortcut fails, choose another combination. If settings do not appear, ensure the GTK4 and Libadwaita GJS bindings are installed. Protected session surfaces such as the lock screen intentionally show no effects.

## Uninstall

Run these commands from the CursorFX project directory to remove the extension completely:

```bash
./scripts/uninstall.sh
```

To remove the extension and reset its saved settings:

```bash
./scripts/uninstall.sh --reset-settings
```

## Architecture

`extension.js` owns the enable and disable lifecycle. `src/core/pointer-tracker.js` uses GNOME Shell's pointer watcher; `cursor-manager.js` holds bounded in-memory pointer history. `src/rendering/overlay.js` owns one nonreactive St drawing actor, and `renderer.js` paints the outline, trail, and ripples with Cairo. The preferences process uses GTK4 and Libadwaita in `prefs.js` and `src/ui/`, separate from Shell runtime imports. GSettings is the only persistent store.

The overlay follows the Shell stage size, so monitor hot-plug and resolution changes resize it. Cairo uses the drawing area's surface scale for HiDPI and fractional scaling. Animation timers stop when the trail and ripples have faded, and the pointer watch stops when CursorFX is disabled. Session transitions destroy the overlay before lock screens appear.

## Privacy

All pointer positions remain in bounded process memory and expire as the trail fades. There is no telemetry, account, network request, analytics, or persistent pointer recording.

## Compatibility report

See [COMPATIBILITY.md](COMPATIBILITY.md) for validation performed and remaining live-session checks.
