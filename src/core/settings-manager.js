export function readConfig(settings) {
    return {
        enabled: settings.get_boolean('enabled'),
        circleEnabled: settings.get_boolean('circle-enabled'),
        circleColor: settings.get_string('circle-color'),
        circleRadius: settings.get_int('circle-radius'),
        circleThickness: settings.get_int('circle-thickness'),
        circleOpacity: settings.get_int('circle-opacity'),
        circleGlow: settings.get_boolean('circle-glow'),
        trailEnabled: settings.get_boolean('trail-enabled'),
        trailColor: settings.get_string('trail-color'),
        trailLength: settings.get_int('trail-length'),
        trailThickness: settings.get_int('trail-thickness'),
        trailOpacity: settings.get_int('trail-opacity'),
        trailFade: settings.get_int('trail-fade'),
        trailSmoothness: settings.get_int('trail-smoothness'),
        clickEnabled: settings.get_boolean('click-enabled'),
        clickDuration: settings.get_int('click-duration'),
        clickRadius: settings.get_int('click-radius'),
        clickOpacity: settings.get_int('click-opacity'),
        monitorMode: settings.get_string('monitor-mode'),
    };
}
