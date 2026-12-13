import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dropIndex} from '../app/js/calc.js';

test('de plaats van het gesleepte potje volgt uit hoeveel andere rijen erboven zitten', () => {
  const middles = [20, 60, 100]; // middens van de andere rijen
  assert.equal(dropIndex(middles, 0), 0);
  assert.equal(dropIndex(middles, 30), 1);
  assert.equal(dropIndex(middles, 61), 2);
  assert.equal(dropIndex(middles, 500), 3);
  assert.equal(dropIndex([], 10), 0);
});
