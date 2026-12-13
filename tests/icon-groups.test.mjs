import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ICONS, iconGroups} from '../app/js/calc.js';

test('elk icoon staat in precies één groep', () => {
  const keys = iconGroups('').flatMap(g => g.keys);
  assert.deepEqual([...keys].sort(), Object.keys(ICONS).sort());
});
test('zoeken op naam of groep, lege groepen vallen weg', () => {
  assert.deepEqual(iconGroups(' auto ').flatMap(g => g.keys), ['car']);
  assert.deepEqual(iconGroups('vervoer'), [{title: 'Vervoer', keys: ['car', 'bus', 'bike']}]);
  assert.deepEqual(iconGroups('bestaatniet'), []);
});
