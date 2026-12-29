import test from 'node:test';
import assert from 'node:assert/strict';
import {render} from '../src/rendering/renderer.js';
import {parseHex, validHex} from '../src/utils/colors.js';

test('hex colors are validated and decoded', () => {
    assert.equal(validHex('#32CD32'), true);
    assert.equal(validHex('green'), false);
    assert.deepEqual(parseHex('#FF0000'), [1, 0, 0]);
});

test('renderer draws bounded trail, highlight, and ripples', () => {
    const calls = [];
    const ctx = Object.fromEntries(['save','restore','scale','setSourceRGBA','setLineWidth','setLineCap','moveTo','lineTo','curveTo','stroke','arc'].map(k => [k, (...args) => calls.push([k, ...args])]));
    const config = {trailEnabled:true, trailColor:'#FF2222', trailOpacity:100, trailFade:550, trailThickness:5, trailSmoothness:5, circleEnabled:true, circleColor:'#32CD32', circleRadius:25, circleThickness:3, circleOpacity:100, circleGlow:false, clickEnabled:true, clickOpacity:100, clickDuration:450, clickRadius:48};
    const state = {pointer:{x:10,y:12}, points:[{x:1,y:1,time:100},{x:10,y:12,time:200}], ripples:[{x:10,y:12,time:200,color:'#32CD32'}]};
    render(ctx, state, config, 300);
    assert.equal(calls.filter(c => c[0] === 'arc').length, 2);
    assert.ok(calls.some(c => c[0] === 'lineTo' && c[1] === 10));
    calls.length = 0;
    render(ctx, state, config, 1000);
    assert.equal(calls.some(c => c[0] === 'lineTo'), false);
});
