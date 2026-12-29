import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';
import Gdk from 'gi://Gdk';
import GLib from 'gi://GLib';
import {buildPreferences} from '../src/ui/preferences.js';

const app = new Adw.Application({application_id: 'org.cursorfx.Smoke'});
app.connect('activate', () => {
    const window = new Adw.PreferencesWindow({application: app});
    const source = Gio.SettingsSchemaSource.new_from_directory('schemas', Gio.SettingsSchemaSource.get_default(), false);
    const schema = source.lookup('org.gnome.shell.extensions.cursorfx', false);
    const settings = new Gio.Settings({settings_schema: schema});
    buildPreferences(window, settings, {Adw, Gio, Gtk, Gdk, GLib});
    window.present();
    GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1500, () => { window.close(); app.quit(); return GLib.SOURCE_REMOVE; });
});
app.run([]);
