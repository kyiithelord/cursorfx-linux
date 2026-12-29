import GObject from 'gi://GObject';
import Gio from 'gi://Gio';
import * as QuickSettings from 'resource:///org/gnome/shell/ui/quickSettings.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {PRESETS} from '../utils/constants.js';

const Toggle = GObject.registerClass(class CursorFXToggle extends QuickSettings.QuickMenuToggle {
    constructor(extension) {
        super({title: 'CursorFX', icon_name: 'input-mouse-symbolic', toggle_mode: true});
        this._settings = extension.getSettings();
        this._id = this._settings.connect('changed::enabled', () => this.checked = this._settings.get_boolean('enabled'));
        this.checked = this._settings.get_boolean('enabled');
        this.connect('notify::checked', () => this._settings.set_boolean('enabled', this.checked));
        this.menu.addAction('Preferences', () => extension.openPreferences());
        for (const name of Object.keys(PRESETS))
            this.menu.addAction(name, () => {
                for (const [key, value] of Object.entries(PRESETS[name])) {
                    if (typeof value === 'boolean')
                        this._settings.set_boolean(key, value);
                    else if (typeof value === 'number')
                        this._settings.set_int(key, value);
                    else
                        this._settings.set_string(key, value);
                }
            });
    }

    destroy() {
        this._settings.disconnect(this._id);
        super.destroy();
    }
});

const Indicator = GObject.registerClass(class CursorFXIndicator extends QuickSettings.SystemIndicator {
    constructor(extension) {
        super();
        this._icon = this._addIndicator();
        this._icon.icon_name = 'input-mouse-symbolic';
        this.quickSettingsItems.push(new Toggle(extension));
    }

    destroy() {
        this.quickSettingsItems.forEach(item => item.destroy());
        super.destroy();
    }
});

export function addQuickSettings(extension) {
    const indicator = new Indicator(extension);
    Main.panel.statusArea.quickSettings.addExternalIndicator(indicator);
    return indicator;
}
