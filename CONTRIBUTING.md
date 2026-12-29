# Contributing

CursorFX targets GNOME Shell 50.x on Wayland. Keep Shell modules free of GTK imports, use GSettings for configuration, and clean up actors, signals, timers, and keybindings on disable. Run `./scripts/validate.sh` and test the extension in a GNOME 50 session before submitting a pull request. Include the Shell version, display server, and relevant logs in bug reports.

Do not add telemetry, network dependencies, or persistent pointer history.
