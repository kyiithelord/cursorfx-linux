export const PRESETS = {
    Classic: { 'circle-color': '#32CD32', 'trail-color': '#FF2222', 'circle-radius': 25, 'trail-enabled': true, 'trail-opacity': 100 },
    Developer: { 'circle-color': '#00BFFF', 'trail-color': '#00BFFF', 'circle-radius': 25, 'trail-enabled': true, 'trail-opacity': 85 },
    Presentation: { 'circle-color': '#FFD700', 'trail-color': '#FF2222', 'circle-radius': 45, 'trail-enabled': false, 'trail-opacity': 100 },
    Gaming: { 'circle-color': '#AA55FF', 'trail-color': '#FF00FF', 'circle-radius': 28, 'trail-enabled': true, 'trail-opacity': 100 },
    Minimal: { 'circle-color': '#FFFFFF', 'trail-color': '#FF2222', 'circle-radius': 14, 'trail-enabled': false, 'trail-opacity': 100 },
    Recording: { 'circle-color': '#32CD32', 'trail-color': '#FF2222', 'circle-radius': 27, 'trail-enabled': true, 'trail-opacity': 55 },
};

export const CONFIG_KEYS = [
    'enabled', 'circle-enabled', 'circle-color', 'circle-radius', 'circle-thickness', 'circle-opacity', 'circle-glow',
    'trail-enabled', 'trail-color', 'trail-length', 'trail-thickness', 'trail-opacity', 'trail-fade', 'trail-smoothness',
    'click-enabled', 'double-click-enabled', 'click-duration', 'click-radius', 'click-opacity',
    'left-click-color', 'middle-click-color', 'right-click-color', 'performance-mode', 'monitor-mode',
];
