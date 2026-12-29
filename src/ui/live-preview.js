import {render} from '../rendering/renderer.js';
import {readConfig} from '../core/settings-manager.js';

export function makePreview(Gtk, GLib, settings) {
    let globalActive = false;
    const box = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 0});
    box.add_css_class('cursorfx-preview');
    const label = new Gtk.Label({label: '/* CursorFX Live Preview */\n\nconst cursor = new CursorFX();', xalign: 0});
    label.add_css_class('cursorfx-code');
    box.append(label);
    const area = new Gtk.DrawingArea({content_height: 210, hexpand: true});
    box.append(area);
    const hint = new Gtk.Label({label: 'Move your mouse here', xalign: 0});
    hint.add_css_class('cursorfx-hint');
    box.append(hint);
    const state = {pointer: null, points: [], ripples: []};
    let timer = 0;
    const draw = () => area.queue_draw();
    const animate = () => {
        if (timer)
            return;
        timer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 16, () => {
            const now = Date.now();
            const config = readConfig(settings);
            state.points = state.points.filter(p => now - p.time < config.trailFade);
            state.ripples = state.ripples.filter(r => now - r.time < config.clickDuration);
            draw();
            if (state.points.length || state.ripples.length)
                return GLib.SOURCE_CONTINUE;
            timer = 0;
            return GLib.SOURCE_REMOVE;
        });
    };
    area.set_draw_func((_area, ctx) => {
        if (!(globalActive && settings.get_boolean('enabled')))
            render(ctx, state, readConfig(settings), Date.now());
    });
    const motion = new Gtk.EventControllerMotion();
    motion.connect('motion', (_controller, x, y) => {
        if (globalActive && settings.get_boolean('enabled'))
            return;
        const config = readConfig(settings);
        state.pointer = {x, y};
        if (config.trailEnabled) {
            state.points.push({x, y, time: Date.now()});
            state.points.splice(0, Math.max(0, state.points.length - config.trailLength));
        }
        draw();
        animate();
    });
    motion.connect('leave', () => { state.pointer = null; draw(); });
    area.add_controller(motion);
    const click = new Gtk.GestureClick();
    click.set_button(0);
    click.connect('pressed', (gesture, count, x, y) => {
        if ((globalActive && settings.get_boolean('enabled')) || !settings.get_boolean('click-enabled'))
            return;
        const key = {1: 'left-click-color', 2: 'middle-click-color', 3: 'right-click-color'}[gesture.get_current_button()];
        const color = key && settings.get_string(key);
        if (!color)
            return;
        state.ripples.push({x, y, time: Date.now(), color});
        if (count > 1 && settings.get_boolean('double-click-enabled'))
            state.ripples.push({x, y, time: Date.now() + 90, color});
        animate();
    });
    area.add_controller(click);
    const changedId = settings.connect('changed', draw);
    box.connect('destroy', () => {
        settings.disconnect(changedId);
        if (timer)
            GLib.Source.remove(timer);
    });
    return {box, hint, setGlobalActive(active) { globalActive = active; draw(); }};
}
