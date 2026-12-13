import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addColor, replaceColor} from '../app/js/calc.js';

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
test('een eigen kleur aanpassen houdt haar plaats', () => {
  const list = ['#111111', '#222222', '#333333'];
  assert.deepEqual(replaceColor(list, '#222222', '#ABCDEF', fixed), ['#111111', '#abcdef', '#333333']);
  assert.deepEqual(replaceColor(list, '#222222', '#222222', fixed), list);
});
test('aanpassen naar een kleur die er al is, maakt geen dubbel', () => {
  const list = ['#111111', '#222222'];
  assert.deepEqual(replaceColor(list, '#222222', '#111111', fixed), ['#111111']);
  assert.deepEqual(replaceColor(list, '#222222', '#3b9dff', fixed), ['#111111']);
  assert.deepEqual(replaceColor(list, '#222222', 'rood', fixed), list);
});
