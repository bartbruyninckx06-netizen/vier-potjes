import {test} from 'node:test';
import assert from 'node:assert/strict';
import {potColors} from '../app/js/calc.js';

test('vaste potjes houden hun kleur, andere krijgen de volgende vrije', () => {
  assert.deepEqual(potColors(['essentials', 'growth', 'stability', 'fun']), [0, 1, 2, 3]);
  assert.deepEqual(potColors(['x', 'fun', 'y']), [4, 3, 5]);
  assert.equal(potColors(Array.from({length: 10}, (_, i) => `p${i}`)).every(c => c >= 4 && c <= 9), true);
});
