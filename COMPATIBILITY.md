# Compatibility and test report

Date: 2026-12-29

Target: Ubuntu 26.04.1 LTS, GNOME Shell 50.1, Wayland, x86_64.

## Verified here

- Local environment reports GNOME Shell 50.1 and Wayland.
- GTK4 and Libadwaita GJS bindings load.
- The installed GNOME Shell 50.1 `pointerWatcher.js` uses `global.get_pointer()`; the installed Shell typelib exposes that method. Its `addWatch()` callback supplies coordinates only when they change and pauses polling after user idle.
- Ubuntu runs GNOME Shell with session mode `ubuntu` (derived from `user`). The renderer checks session capabilities so it runs there while remaining absent from lock and greeter modes.
- All JavaScript files pass Node syntax checking.
- GSettings schema passes strict compilation.
- Shell scripts pass `bash -n`; metadata parses as JSON.
- Renderer unit tests pass for color parsing, visible effects, and expiry.
- GSettings defaults, writes, reads, and reset pass with an isolated memory backend; preset validation tests reject unknown keys and out-of-range values.
- The actual GTK4/Libadwaita preferences window opened and closed on this desktop in a GJS smoke test after a GNOME 50 GTK CSS API adjustment.
- Both release archives were generated.

## Not yet verified in this session

GNOME Shell initially did not discover the extension until a new login. After login it reported CursorFX as `ACTIVE`, but the renderer did not start because the first implementation accepted only the literal `user` mode. Ubuntu uses `ubuntu`, a derived user mode. This is now fixed and deployed, but the running Shell caches the previously imported JavaScript, so another logout/login is required to verify actual global drawing. Pointer tracking over client windows, Quick Settings, shortcuts, lock/unlock, multi-monitor changes, fractional scaling, and repeated live enable/disable cycles still need hands-on validation. No screenshot, GIF, or benchmark is published without that live verification.

The click ripple limitation for Wayland application windows is intrinsic to the stage event scope, as described in the README.

## After login checklist

1. Run `gnome-extensions enable cursorfx@local` and inspect `gnome-extensions info cursorfx@local` for state and errors.
2. Move the pointer over Terminal, Firefox, and another native or XWayland app; check circle alignment and trail fade.
3. Open preferences, change color and radius, and confirm immediate update and persistence across reopening.
4. Toggle effects via shortcuts and Quick Settings. Test preset switching and custom JSON import/export.
5. Test Shell UI clicks; confirm normal clicks still work. Application window clicks will not trigger ripples.
6. Lock and unlock the screen, hot-plug a monitor, change scale, and repeat disable/enable while watching the journal for errors.

Use `journalctl --user -b | grep -i cursorfx` for diagnostics.
