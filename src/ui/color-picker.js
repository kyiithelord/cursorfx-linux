import {validHex} from '../utils/colors.js';

export function addColorControls(group, key, swatches, settings, {Adw, Gtk, Gdk}) {
    const titles = {'circle-color': 'Highlight color', 'trail-color': 'Trail color', 'left-click-color': 'Left click color', 'middle-click-color': 'Middle click color', 'right-click-color': 'Right click color'};
    const row = new Adw.ActionRow({title: titles[key] ?? key});
    const colors = new Gtk.Box({spacing: 7, valign: Gtk.Align.CENTER});
    for (const color of swatches) {
        const button = new Gtk.Button({label: '●', tooltip_text: color});
        button.add_css_class('flat');
        button.add_css_class('cursorfx-swatch');
        button.set_css_classes(['flat', 'cursorfx-swatch']);
        const provider = new Gtk.CssProvider();
        const rule = `button { color: ${color}; font-size: 24px; padding: 0 3px; }`;
        provider.load_from_data(rule, rule.length);
        button.get_style_context().add_provider(provider, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
        button.connect('clicked', () => settings.set_string(key, color));
        colors.append(button);
    }
    const picker = new Gtk.ColorDialogButton({dialog: new Gtk.ColorDialog(), tooltip_text: 'Choose custom color'});
    picker.connect('notify::rgba', () => {
        const rgba = picker.get_rgba();
        const hex = `#${[rgba.red, rgba.green, rgba.blue].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
        settings.set_string(key, hex);
    });
    colors.append(picker);
    row.add_suffix(colors);
    group.add(row);
    const entryRow = new Adw.EntryRow({title: 'Hex color'});
    entryRow.text = settings.get_string(key);
    entryRow.connect('changed', () => {
        if (validHex(entryRow.text)) {
            entryRow.remove_css_class('error');
            settings.set_string(key, entryRow.text.toUpperCase());
        } else {
            entryRow.add_css_class('error');
        }
    });
    const id = settings.connect(`changed::${key}`, () => {
        if (entryRow.text.toUpperCase() !== settings.get_string(key).toUpperCase())
            entryRow.text = settings.get_string(key);
        const rgba = new Gdk.RGBA();
        if (rgba.parse(settings.get_string(key)))
            picker.set_rgba(rgba);
    });
    entryRow.connect('destroy', () => settings.disconnect(id));
    group.add(entryRow);
}
