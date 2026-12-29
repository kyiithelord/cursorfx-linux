import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePreset} from '../src/ui/preferences.js';

const settings = {get_default_value: key => ({deepUnpack: () => key === 'circle-radius' ? 25 : '#32CD32'})};

test('preset import accepts valid known settings', () => {
    assert.deepEqual(validatePreset(settings, {format: 'cursorfx-preset-v1', settings: {'circle-radius': 30, 'circle-color': '#00BFFF'}}), {'circle-radius': 30, 'circle-color': '#00BFFF'});
});

test('preset import rejects unknown keys and unsafe values', () => {
    for (const values of [{'unknown-key': 1}, {'circle-radius': 999}, {'circle-color': 'red'}])
        assert.throws(() => validatePreset(settings, {format: 'cursorfx-preset-v1', settings: values}));
});
