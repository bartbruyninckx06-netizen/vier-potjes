import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addColor} from '../app/js/calc.js';

const fixed = ['#5cff4a', '#3b9dff'];

test('een eigen kleur komt achteraan in de lijst', () => {
  assert.deepEqual(addColor([], '#c0397a', fixed), ['#c0397a']);
  assert.deepEqual(addColor(['#c0397a'], '#123456', fixed), ['#c0397a', '#123456']);
});
test('geen dubbels, vaste of ongeldige kleuren', () => {
  assert.deepEqual(addColor(['#c0397a'], '#C0397A', fixed), ['#c0397a']);
  assert.deepEqual(addColor([], '#3B9DFF', fixed), []);
  assert.deepEqual(addColor([], 'rood', fixed), []);
});
test('hoogstens twaalf, de oudste valt weg', () => {
  const full = Array.from({length: 12}, (_, i) => `#0000${String(i + 10)}`);
  const next = addColor(full, '#ffffff', fixed);
  assert.equal(next.length, 12);
  assert.equal(next[0], full[1]);
  assert.equal(next[11], '#ffffff');
});
