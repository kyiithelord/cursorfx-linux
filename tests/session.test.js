import test from 'node:test';
import assert from 'node:assert/strict';
import {canRenderInSession} from '../src/core/session.js';

test('normal and Ubuntu desktop modes permit rendering', () => {
    assert.equal(canRenderInSession({hasWindows: true, isLocked: false, isGreeter: false}), true);
});

test('lock and greeter modes suppress rendering', () => {
    assert.equal(canRenderInSession({hasWindows: false, isLocked: true, isGreeter: false}), false);
    assert.equal(canRenderInSession({hasWindows: false, isLocked: false, isGreeter: true}), false);
});
