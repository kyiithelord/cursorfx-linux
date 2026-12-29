import GLib from 'gi://GLib';

export class AnimationEngine {
    constructor(draw, active) {
        this._draw = draw;
        this._active = active;
        this._source = 0;
    }

    wake(interval) {
        this._draw();
        if (this._source)
            return;
        this._source = GLib.timeout_add(GLib.PRIORITY_DEFAULT, interval, () => {
            this._draw();
            if (this._active())
                return GLib.SOURCE_CONTINUE;
            this._source = 0;
            return GLib.SOURCE_REMOVE;
        });
    }

    destroy() {
        if (this._source)
            GLib.Source.remove(this._source);
        this._source = 0;
    }
}
