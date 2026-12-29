import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {render} from './renderer.js';

export class Overlay {
    constructor(state, getConfig) {
        this._area = new St.DrawingArea({reactive: false, can_focus: false});
        this._state = state;
        this._getConfig = getConfig;
        this._area.set_size(global.stage.width, global.stage.height);
        this._paintId = this._area.connect('repaint', area => {
            const [width, height] = area.get_surface_size();
            const ctx = area.get_context();
            // St.DrawingArea's Cairo surface is already in physical pixels.
            const scale = width / Math.max(1, area.width);
            render(ctx, this._state, this._getConfig(), Date.now(), scale);
            ctx.$dispose();
        });
        Main.uiGroup.add_child(this._area);
        this._sizeId = global.stage.connect('notify::allocation', () => this.resize());
        this._monitorId = Main.layoutManager.connect('monitors-changed', () => this.resize());
    }

    resize() {
        this._area.set_size(global.stage.width, global.stage.height);
        this.draw();
    }

    draw() {
        this._area.queue_repaint();
    }

    destroy() {
        global.stage.disconnect(this._sizeId);
        Main.layoutManager.disconnect(this._monitorId);
        this._area.destroy();
        this._area = null;
    }
}
