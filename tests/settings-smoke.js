import Gio from 'gi://Gio';
import {readConfig} from '../src/core/settings-manager.js';

const settings = new Gio.Settings({schema_id: 'org.gnome.shell.extensions.cursorfx'});
if (settings.get_string('circle-color') !== '#32CD32')
    throw new Error('Unexpected circle default');
settings.set_int('circle-radius', 42);
if (readConfig(settings).circleRadius !== 42)
    throw new Error('GSettings did not persist the changed radius');
settings.reset('circle-radius');
if (settings.get_int('circle-radius') !== 25)
    throw new Error('GSettings reset failed');
print('GSettings smoke test passed.');
