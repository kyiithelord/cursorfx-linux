import * as PointerWatcher from 'resource:///org/gnome/shell/ui/pointerWatcher.js';

export class PointerTracker {
    constructor(callback, interval) {
        this._watch = PointerWatcher.getPointerWatcher().addWatch(interval, callback);
    }

    destroy() {
        this._watch?.remove();
        this._watch = null;
    }
}
