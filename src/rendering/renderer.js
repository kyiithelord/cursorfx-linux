import {parseHex} from '../utils/colors.js';

export function render(ctx, state, config, now, scale = 1) {
    ctx.save();
    ctx.scale(scale, scale);
    if (config.trailEnabled && state.points.length > 1) {
        const rgb = parseHex(config.trailColor);
        const points = state.points.filter(p => now - p.time < config.trailFade);
        for (let i = 1; i < points.length; i++) {
            const previous = points[i - 1];
            const point = points[i];
            const age = Math.max(0, 1 - (now - point.time) / config.trailFade);
            const weight = (i + 1) / points.length;
            ctx.setSourceRGBA(...rgb, age * weight * config.trailOpacity / 100);
            ctx.setLineWidth(1 + (config.trailThickness - 1) * weight);
            ctx.setLineCap(1);
            const smoothing = (config.trailSmoothness - 1) / 9;
            if (smoothing > 0 && i < points.length - 1) {
                const next = points[i + 1];
                const endX = point.x * (1 - smoothing * 0.5) + next.x * smoothing * 0.5;
                const endY = point.y * (1 - smoothing * 0.5) + next.y * smoothing * 0.5;
                ctx.moveTo(previous.x, previous.y);
                ctx.curveTo(previous.x, previous.y, point.x, point.y, endX, endY);
            } else {
                ctx.moveTo(previous.x, previous.y);
                ctx.lineTo(point.x, point.y);
            }
            ctx.stroke();
        }
    }
    if (config.circleEnabled && state.pointer) {
        const [r, g, b] = parseHex(config.circleColor);
        const {x, y} = state.pointer;
        const opacity = config.circleOpacity / 100;
        if (config.circleGlow) {
            ctx.setSourceRGBA(r, g, b, opacity * 0.16);
            ctx.setLineWidth(config.circleThickness + 10);
            ctx.arc(x, y, config.circleRadius, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.setSourceRGBA(r, g, b, opacity);
        ctx.setLineWidth(config.circleThickness);
        ctx.arc(x, y, config.circleRadius, 0, Math.PI * 2);
        ctx.stroke();
    }
    if (config.clickEnabled) {
        for (const ripple of state.ripples) {
            if (now < ripple.time)
                continue;
            const progress = Math.min(1, (now - ripple.time) / config.clickDuration);
            const [r, g, b] = parseHex(ripple.color);
            ctx.setSourceRGBA(r, g, b, (1 - progress) * config.clickOpacity / 100);
            ctx.setLineWidth(3 * (1 - progress) + 1);
            ctx.arc(ripple.x, ripple.y, 5 + config.clickRadius * progress, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    ctx.restore();
}
