import {PRESETS, CONFIG_KEYS} from '../utils/constants.js';
import {makePreview} from './live-preview.js';
import {addColorControls} from './color-picker.js';

function page(window, Adw, title, icon) {
    const p = new Adw.PreferencesPage({title, icon_name: icon});
    window.add(p);
    return p;
}

function group(page, Adw, title, description = '') {
    const g = new Adw.PreferencesGroup({title, description});
    page.add(g);
    return g;
}

function toggle(group, Adw, Gio, settings, title, key, subtitle = '') {
    const row = new Adw.SwitchRow({title, subtitle});
    settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
    group.add(row);
    return row;
}

function slider(group, Adw, Gtk, settings, title, key, min, max, unit = '') {
    const row = new Adw.ActionRow({title});
    const box = new Gtk.Box({spacing: 12, valign: Gtk.Align.CENTER});
    const scale = Gtk.Scale.new_with_range(Gtk.Orientation.HORIZONTAL, min, max, 1);
    scale.set_size_request(170, -1);
    scale.draw_value = false;
    scale.value = settings.get_int(key);
    const value = new Gtk.Label({label: `${scale.value}${unit}`, width_chars: 6, xalign: 1});
    scale.connect('value-changed', () => {
        const n = Math.round(scale.value);
        value.label = `${n}${unit}`;
        settings.set_int(key, n);
    });
    const id = settings.connect(`changed::${key}`, () => scale.value = settings.get_int(key));
    row.connect('destroy', () => settings.disconnect(id));
    box.append(scale);
    box.append(value);
    row.add_suffix(box);
    group.add(row);
}

function setValue(settings, key, value) {
    if (typeof value === 'boolean') settings.set_boolean(key, value);
    else if (typeof value === 'number') settings.set_int(key, value);
    else settings.set_string(key, value);
}

function current(settings) {
    const values = {};
    for (const key of CONFIG_KEYS)
        values[key] = settings.get_value(key).deepUnpack();
    return values;
}

function apply(settings, values) {
    settings.delay();
    for (const [key, value] of Object.entries(values))
        setValue(settings, key, value);
    settings.apply();
}

export function validatePreset(settings, data) {
    if (!data || typeof data !== 'object' || Array.isArray(data) || data.format !== 'cursorfx-preset-v1' || !data.settings || typeof data.settings !== 'object')
        throw new Error('Invalid CursorFX preset format');
    const values = data.settings;
    for (const [key, value] of Object.entries(values)) {
        if (!CONFIG_KEYS.includes(key))
            throw new Error(`Unknown setting: ${key}`);
        const defaultValue = settings.get_default_value(key).deepUnpack();
        if (typeof value !== typeof defaultValue || (typeof value === 'number' && !Number.isInteger(value)))
            throw new Error(`Invalid value for ${key}`);
        if (key.endsWith('-color') && !/^#[0-9a-fA-F]{6}$/.test(value))
            throw new Error(`Invalid color for ${key}`);
        const range = {'circle-radius':[10,60], 'circle-thickness':[1,10], 'circle-opacity':[10,100], 'trail-length':[5,100], 'trail-thickness':[1,15], 'trail-opacity':[10,100], 'trail-fade':[100,2000], 'trail-smoothness':[1,10], 'click-duration':[100,1000], 'click-radius':[10,100], 'click-opacity':[10,100]}[key];
        if (range && (value < range[0] || value > range[1]))
            throw new Error(`Out of range: ${key}`);
        if (key === 'performance-mode' && !['power-saving', 'balanced', 'high-performance'].includes(value))
            throw new Error('Invalid performance mode');
        if (key === 'monitor-mode' && !['all', 'primary'].includes(value))
            throw new Error('Invalid monitor mode');
    }
    return values;
}

function notice(window, Adw, title, body) {
    const dialog = new Adw.AlertDialog({heading: title, body});
    dialog.add_response('ok', 'OK');
    dialog.present(window);
}

function validPresetName(name) {
    return name.length > 0 && name.length <= 60 && !['__proto__', 'constructor', 'prototype'].includes(name);
}

export function buildPreferences(window, settings, {Adw, Gio, Gtk, Gdk, GLib}, extensionPath = '.') {
    window.set_title('CursorFX Linux');
    window.set_default_size(880, 760);
    window.search_enabled = true;
    const css = new Gtk.CssProvider();
    const cssText = `
      window { background: #121212; }
      .cursorfx-preview { background: #242424; border: 1px solid #393939; border-radius: 16px; padding: 20px; }
      .cursorfx-code { color: #9cdcfe; font-family: monospace; font-size: 14px; }
      .cursorfx-hint { color: #a0a0a0; font-size: 12px; }
      .cursorfx-swatch { min-width: 26px; }
    `;
    css.load_from_data(cssText, cssText.length);
    Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(), css, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
    const style = Adw.StyleManager.get_default();
    style.color_scheme = Adw.ColorScheme.FORCE_DARK;

    const general = page(window, Adw, 'General', 'preferences-system-symbolic');
    const header = group(general, Adw, 'CursorFX Linux');
    const identity = new Gtk.Box({spacing: 16, margin_top: 8, margin_bottom: 8, valign: Gtk.Align.CENTER});
    const icon = new Gtk.Image({file: `${extensionPath}/assets/icon.svg`, pixel_size: 48});
    const identityText = new Gtk.Label({label: 'CursorFX Linux  ·  Native cursor effects for GNOME', xalign: 0, hexpand: true});
    identity.append(icon); identity.append(identityText); header.add(identity);
    const previewGroup = group(general, Adw, 'Live preview');
    const preview = makePreview(Gtk, GLib, settings);
    previewGroup.add(preview.box);
    const generalGroup = group(general, Adw, 'Desktop effects');
    toggle(generalGroup, Adw, Gio, settings, 'Enable CursorFX', 'enabled', 'Show effects throughout the desktop');
    const status = new Adw.ActionRow({title: 'Extension status', subtitle: 'Checking GNOME Shell…'});
    status.add_suffix(new Gtk.Image({icon_name: 'emblem-ok-symbolic'}));
    generalGroup.add(status);
    Gio.DBus.session.call('org.gnome.Shell.Extensions', '/org/gnome/Shell/Extensions', 'org.gnome.Shell.Extensions', 'GetExtensionInfo', new GLib.Variant('(s)', ['cursorfx@local']), new GLib.VariantType('(a{sv})'), Gio.DBusCallFlags.NONE, -1, null, (bus, result) => {
        try {
            const info = bus.call_finish(result).get_child_value(0);
            const state = info.lookup_value('state', null)?.deepUnpack();
            const active = state === 1;
            status.subtitle = active ? 'Active in GNOME Shell' : state === 3 ? 'GNOME Shell reports an error' : 'Installed; enable it through GNOME Extensions';
            preview.setGlobalActive(active);
        } catch {
            status.subtitle = 'Unable to query GNOME Shell';
        }
    });
    const perf = new Adw.ComboRow({title: 'Performance mode', model: Gtk.StringList.new(['Power Saving', 'Balanced', 'High Performance'])});
    const modes = ['power-saving', 'balanced', 'high-performance'];
    perf.selected = modes.indexOf(settings.get_string('performance-mode'));
    perf.connect('notify::selected', () => settings.set_string('performance-mode', modes[perf.selected]));
    generalGroup.add(perf);
    const monitors = new Adw.ComboRow({title: 'Monitor coverage', model: Gtk.StringList.new(['All monitors', 'Primary monitor only'])});
    monitors.selected = settings.get_string('monitor-mode') === 'primary' ? 1 : 0;
    monitors.connect('notify::selected', () => settings.set_string('monitor-mode', monitors.selected === 1 ? 'primary' : 'all'));
    generalGroup.add(monitors);
    generalGroup.add(new Adw.ActionRow({title: 'Start on login', subtitle: 'GNOME starts CursorFX whenever the extension is enabled'}));
    const shortcuts = group(general, Adw, 'Keyboard shortcuts', 'Use GNOME accelerator notation, for example Super+Shift+C. Leave empty to disable.');
    for (const [key, title] of [['toggle-all','Toggle all'],['toggle-circle','Toggle highlight'],['toggle-trail','Toggle trail'],['open-preferences','Open preferences']]) {
        const row = new Adw.EntryRow({title});
        row.text = settings.get_strv(key)[0] ?? '';
        row.connect('apply', () => {
            const text = row.text.trim();
            const other = ['toggle-all','toggle-circle','toggle-trail','open-preferences'].filter(k => k !== key);
            if (text && other.some(k => settings.get_strv(k).includes(text))) {
                notice(window, Adw, 'Shortcut conflict', 'This shortcut is already assigned to another CursorFX action.');
                return;
            }
            if (text && !Gtk.accelerator_parse(text)[0]) {
                notice(window, Adw, 'Invalid shortcut', 'Enter a valid GNOME accelerator.');
                return;
            }
            settings.set_strv(key, text ? [text] : []);
        });
        row.show_apply_button = true;
        shortcuts.add(row);
    }

    const highlight = page(window, Adw, 'Cursor Highlight', 'media-record-symbolic');
    const hg = group(highlight, Adw, 'Circle');
    toggle(hg, Adw, Gio, settings, 'Show circle', 'circle-enabled');
    addColorControls(hg, 'circle-color', ['#32CD32','#00BFFF','#FFD700','#FFFFFF'], settings, {Adw,Gtk,Gdk});
    slider(hg, Adw, Gtk, settings, 'Circle radius', 'circle-radius', 10, 60, ' px');
    slider(hg, Adw, Gtk, settings, 'Border thickness', 'circle-thickness', 1, 10, ' px');
    slider(hg, Adw, Gtk, settings, 'Opacity', 'circle-opacity', 10, 100, '%');
    toggle(hg, Adw, Gio, settings, 'Soft glow', 'circle-glow');

    const trail = page(window, Adw, 'Mouse Trail', 'draw-freehand-symbolic');
    const tg = group(trail, Adw, 'Movement trail');
    toggle(tg, Adw, Gio, settings, 'Show trail', 'trail-enabled');
    addColorControls(tg, 'trail-color', ['#FF2222','#00BFFF','#32CD32','#FF00FF'], settings, {Adw,Gtk,Gdk});
    slider(tg, Adw, Gtk, settings, 'Length', 'trail-length', 5, 100, ' pts');
    slider(tg, Adw, Gtk, settings, 'Maximum thickness', 'trail-thickness', 1, 15, ' px');
    slider(tg, Adw, Gtk, settings, 'Opacity', 'trail-opacity', 10, 100, '%');
    slider(tg, Adw, Gtk, settings, 'Fade duration', 'trail-fade', 100, 2000, ' ms');
    slider(tg, Adw, Gtk, settings, 'Smoothness', 'trail-smoothness', 1, 10);

    const clicks = page(window, Adw, 'Click Effects', 'input-mouse-symbolic');
    const cg = group(clicks, Adw, 'Ripples', 'Click effects appear where GNOME Shell receives the event.');
    const circleLink = new Adw.ActionRow({title: 'Looking for the cursor circle?', subtitle: 'Circle size and color are in Cursor Highlight.'});
    const circleButton = new Gtk.Button({label: 'Open circle settings', valign: Gtk.Align.CENTER});
    circleButton.connect('clicked', () => window.set_visible_page(highlight));
    circleLink.add_suffix(circleButton);
    cg.add(circleLink);
    toggle(cg, Adw, Gio, settings, 'Show click ripples', 'click-enabled');
    toggle(cg, Adw, Gio, settings, 'Double-click ripple', 'double-click-enabled');
    slider(cg, Adw, Gtk, settings, 'Duration', 'click-duration', 100, 1000, ' ms');
    slider(cg, Adw, Gtk, settings, 'Ripple radius', 'click-radius', 10, 100, ' px');
    slider(cg, Adw, Gtk, settings, 'Opacity', 'click-opacity', 10, 100, '%');
    addColorControls(cg, 'left-click-color', ['#32CD32','#00BFFF','#FFD700','#FFFFFF'], settings, {Adw,Gtk,Gdk});
    addColorControls(cg, 'middle-click-color', ['#FFD700','#32CD32','#00BFFF','#FFFFFF'], settings, {Adw,Gtk,Gdk});
    addColorControls(cg, 'right-click-color', ['#00BFFF','#32CD32','#FFD700','#FFFFFF'], settings, {Adw,Gtk,Gdk});

    const presets = page(window, Adw, 'Presets', 'view-grid-symbolic');
    const builtins = group(presets, Adw, 'Built-in presets');
    for (const [name, values] of Object.entries(PRESETS)) {
        const row = new Adw.ActionRow({title: name});
        const button = new Gtk.Button({label: 'Apply', valign: Gtk.Align.CENTER});
        button.connect('clicked', () => apply(settings, values));
        row.add_suffix(button);
        builtins.add(row);
    }
    const custom = group(presets, Adw, 'Custom presets');
    const nameRow = new Adw.EntryRow({title: 'Preset name'});
    custom.add(nameRow);
    const saveRow = new Adw.ActionRow({title: 'Save current configuration'});
    const save = new Gtk.Button({label: 'Save', valign: Gtk.Align.CENTER});
    saveRow.add_suffix(save);
    custom.add(saveRow);
    const customList = group(presets, Adw, 'Saved presets');
    const loadCustom = () => {
        try { return JSON.parse(settings.get_string('custom-presets')); } catch { return {}; }
    };
    let customRows = [];
    const refresh = () => {
        for (const child of customRows) customList.remove(child);
        customRows = [];
        for (const [name, values] of Object.entries(loadCustom())) {
            const row = new Adw.ActionRow({title: name});
            for (const [label, callback] of [['Apply', () => apply(settings, values)], ['Rename', () => {
                const target = nameRow.text.trim();
                if (!validPresetName(target)) { notice(window, Adw, 'Invalid name', 'Enter a name of 1–60 characters.'); return; }
                const presets = loadCustom();
                if (target !== name && Object.hasOwn(presets, target)) { notice(window, Adw, 'Name already used', 'Choose a different preset name.'); return; }
                delete presets[name]; presets[target] = values;
                settings.set_string('custom-presets', JSON.stringify(presets));
            }], ['Delete', () => { const presets = loadCustom(); delete presets[name]; settings.set_string('custom-presets', JSON.stringify(presets)); }]]) {
                const button = new Gtk.Button({label, valign: Gtk.Align.CENTER});
                button.connect('clicked', callback);
                row.add_suffix(button);
            }
            customList.add(row);
            customRows.push(row);
        }
    };
    save.connect('clicked', () => {
        const name = nameRow.text.trim();
        if (!validPresetName(name)) { notice(window, Adw, 'Invalid name', 'Enter a name of 1–60 characters.'); return; }
        const values = loadCustom();
        if (Object.hasOwn(values, name)) { notice(window, Adw, 'Name already used', 'Choose a different preset name.'); return; }
        values[name] = current(settings);
        settings.set_string('custom-presets', JSON.stringify(values));
    });
    const customId = settings.connect('changed::custom-presets', refresh);
    window.connect('destroy', () => settings.disconnect(customId));
    refresh();
    const files = group(presets, Adw, 'Import and export');
    const fileRow = new Adw.ActionRow({title: 'Preset JSON'});
    const open = new Gtk.Button({label: 'Import', valign: Gtk.Align.CENTER});
    const exportButton = new Gtk.Button({label: 'Export current', valign: Gtk.Align.CENTER});
    fileRow.add_suffix(open); fileRow.add_suffix(exportButton); files.add(fileRow);
    open.connect('clicked', () => new Gtk.FileDialog().open(window, null, (dialog, result) => {
        try {
            const file = dialog.open_finish(result);
            if (file.query_info('standard::size', Gio.FileQueryInfoFlags.NONE, null).get_size() > 65536)
                throw new Error('File is too large');
            const [ok, bytes] = file.load_contents(null);
            if (!ok || bytes.length > 65536) throw new Error('File is too large');
            apply(settings, validatePreset(settings, JSON.parse(new TextDecoder().decode(bytes))));
        } catch (error) { if (!error.matches?.(Gio.IOErrorEnum, Gio.IOErrorEnum.CANCELLED)) notice(window, Adw, 'Import failed', String(error)); }
    }));
    exportButton.connect('clicked', () => new Gtk.FileDialog().save(window, null, (dialog, result) => {
        try {
            const file = dialog.save_finish(result);
            const data = JSON.stringify({format: 'cursorfx-preset-v1', settings: current(settings)}, null, 2);
            file.replace_contents(new TextEncoder().encode(data), null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);
        } catch (error) { if (!error.matches?.(Gio.IOErrorEnum, Gio.IOErrorEnum.CANCELLED)) notice(window, Adw, 'Export failed', String(error)); }
    }));

    const about = page(window, Adw, 'About', 'help-about-symbolic');
    const ag = group(about, Adw, 'CursorFX Linux');
    for (const [title, subtitle] of [['Version','1.0.0'],['License','MIT'],['GNOME Shell','50'],['Repository','https://github.com/kyiithelord/cursorfx-linux'],['Privacy','Offline; movement history remains in memory']])
        ag.add(new Adw.ActionRow({title, subtitle}));
    const reset = group(about, Adw, 'Reset');
    const resetRow = new Adw.ActionRow({title: 'Reset all settings'});
    const resetButton = new Gtk.Button({label: 'Reset Settings', valign: Gtk.Align.CENTER});
    resetButton.add_css_class('destructive-action');
    resetButton.connect('clicked', () => {
        const dialog = new Adw.AlertDialog({heading: 'Reset CursorFX?', body: 'All configuration, shortcuts, and custom presets will be reset to defaults.'});
        dialog.add_response('cancel', 'Cancel'); dialog.add_response('reset', 'Reset');
        dialog.set_response_appearance('reset', Adw.ResponseAppearance.DESTRUCTIVE);
        dialog.connect('response', (_dialog, response) => {
            if (response === 'reset') for (const key of settings.settings_schema.list_keys()) settings.reset(key);
        });
        dialog.present(window);
    });
    resetRow.add_suffix(resetButton); reset.add(resetRow);
}
