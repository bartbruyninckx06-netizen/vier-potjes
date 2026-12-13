import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ICONS, iconGroups} from '../app/js/calc.js';

test('minstens 50 iconen, elk in precies één groep', () => {
  assert.ok(Object.keys(ICONS).length >= 50);
  const keys = iconGroups().flatMap(g => g.keys);
  assert.deepEqual([...keys].sort(), Object.keys(ICONS).sort());
});
