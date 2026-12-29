import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import {CursorManager} from './src/core/cursor-manager.js';
import {canRenderInSession} from './src/core/session.js';
import {addQuickSettings} from './src/ui/quick-settings.js';

export default class CursorFXExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._sessionId = Main.sessionMode.connect('updated', () => this._syncSession());
        this._syncSession();
        this._indicator = addQuickSettings(this);
        const bindings = {
            'toggle-all': () => this._toggle('enabled'),
            'toggle-circle': () => this._toggle('circle-enabled'),
            'toggle-trail': () => this._toggle('trail-enabled'),
            'open-preferences': () => this.openPreferences(),
        };
        this._bindings = [];
        for (const [key, callback] of Object.entries(bindings)) {
            try {
                const result = Main.wm.addKeybinding(key, this._settings, Meta.KeyBindingFlags.NONE, Shell.ActionMode.NORMAL, callback);
                if (result !== false)
                    this._bindings.push(key);
            } catch (error) {
                console.warn(`CursorFX: unable to register ${key}: ${error}`);
            }
        }
    }

    _toggle(key) {
        this._settings.set_boolean(key, !this._settings.get_boolean(key));
    }

    _syncSession() {
        if (canRenderInSession(Main.sessionMode)) {
            if (!this._manager) {
                this._manager = new CursorManager(this._settings);
                console.info(`CursorFX: renderer started in ${Main.sessionMode.currentMode} session`);
            }
        } else {
            this._manager?.destroy();
            this._manager = null;
        }
    }

    disable() {
        for (const key of this._bindings)
            Main.wm.removeKeybinding(key);
        this._bindings = [];
        this._indicator?.destroy();
        this._indicator = null;
        Main.sessionMode.disconnect(this._sessionId);
        this._manager?.destroy();
        this._manager = null;
        this._settings = null;
    }
}
