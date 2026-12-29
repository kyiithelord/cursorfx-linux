import Clutter from 'gi://Clutter';
import {AnimationEngine} from './animation-engine.js';
import {PointerTracker} from './pointer-tracker.js';
import {Overlay} from '../rendering/overlay.js';
import {readConfig} from './settings-manager.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export class CursorManager {
    constructor(settings) {
        this._settings = settings;
        this._state = {pointer: null, points: [], ripples: []};
        this._config = readConfig(settings);
        this._overlay = new Overlay(this._state, () => this._config);
        this._engine = new AnimationEngine(() => this._overlay.draw(), () => this._prune());
        this._settingsId = settings.connect('changed', () => this._onSettings());
        this._eventId = global.stage.connect('captured-event', (_actor, event) => {
            if (!this._config.enabled || !this._config.clickEnabled || event.type() !== Clutter.EventType.BUTTON_PRESS)
                return Clutter.EVENT_PROPAGATE;
            const button = event.get_button();
            if (![1, 2, 3].includes(button))
                return Clutter.EVENT_PROPAGATE;
            const [x, y] = event.get_coords();
            if (!this._insideEnabledMonitor(x, y))
                return Clutter.EVENT_PROPAGATE;
            const color = {1: 'left-click-color', 2: 'middle-click-color', 3: 'right-click-color'};
            const rippleColor = this._settings.get_string(color[button]);
            this._state.ripples.push({x, y, time: Date.now(), color: rippleColor});
            if (this._settings.get_boolean('double-click-enabled') && button === this._lastButton && Date.now() - this._lastClick < 350)
                this._state.ripples.push({x, y, time: Date.now() + 90, color: rippleColor});
            this._lastButton = button;
            this._lastClick = Date.now();
            this._engine.wake(this._interval());
            return Clutter.EVENT_PROPAGATE;
        });
        if (this._config.enabled)
            this._startWatch();
        this._watchInterval = this._interval();
    }

    _interval() {
        return {'power-saving': 33, balanced: 16, 'high-performance': 8}[this._settings.get_string('performance-mode')] ?? 16;
    }

    _startWatch() {
        this._tracker?.destroy();
        this._tracker = new PointerTracker((x, y) => this._onMove(x, y), this._interval());
        const [x, y] = global.get_pointer();
        this._onMove(x, y);
    }

    _onSettings() {
        const interval = this._interval();
        this._config = readConfig(this._settings);
        if (this._config.enabled && (!this._tracker || interval !== this._watchInterval))
            this._startWatch();
        if (!this._config.enabled) {
            this._tracker?.destroy();
            this._tracker = null;
        }
        this._watchInterval = interval;
        if (!this._config.enabled) {
            this._state.pointer = null;
            this._state.points = [];
            this._state.ripples = [];
        } else if (this._state.pointer && !this._insideEnabledMonitor(this._state.pointer.x, this._state.pointer.y)) {
            this._state.pointer = null;
            this._state.points = [];
        }
        this._overlay.draw();
    }

    _onMove(x, y) {
        if (!this._config.enabled)
            return;
        if (!this._insideEnabledMonitor(x, y)) {
            this._state.pointer = null;
            this._state.points = [];
            this._overlay.draw();
            return;
        }
        const previous = this._state.pointer;
        if (previous?.x === x && previous?.y === y)
            return;
        const now = Date.now();
        this._state.pointer = {x, y};
        if (this._config.trailEnabled) {
            if (previous && Math.hypot(x - previous.x, y - previous.y) > 250)
                this._state.points = [];
            this._state.points.push({x, y, time: now});
            this._state.points.splice(0, Math.max(0, this._state.points.length - this._config.trailLength));
        }
        this._engine.wake(this._interval());
    }

    _prune() {
        const now = Date.now();
        this._state.points = this._state.points.filter(p => now - p.time < this._config.trailFade);
        this._state.ripples = this._state.ripples.filter(r => now - r.time < this._config.clickDuration);
        return this._state.points.length > 0 || this._state.ripples.length > 0;
    }

    _insideEnabledMonitor(x, y) {
        if (this._config.monitorMode !== 'primary')
            return true;
        const monitor = Main.layoutManager.primaryMonitor;
        return monitor && x >= monitor.x && x < monitor.x + monitor.width && y >= monitor.y && y < monitor.y + monitor.height;
    }

    destroy() {
        this._tracker?.destroy();
        this._engine.destroy();
        this._settings.disconnect(this._settingsId);
        global.stage.disconnect(this._eventId);
        this._overlay.destroy();
        this._state.points = [];
        this._state.ripples = [];
    }
}
