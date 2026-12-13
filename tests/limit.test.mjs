import {test} from 'node:test';
import assert from 'node:assert/strict';
import {potsError} from '../app/js/calc.js';
import {toBackup, fromBackup} from '../app/js/store.js';

const pots = count => Array.from({length: count}, (_, i) => ({id: `p${i}`, name: `Potje ${i}`, percent: i ? 1 : 101 - count}));

test('tot 50 potjes, ook in een inkomst en de reservekopie', () => {
  assert.equal(potsError(pots(50)), null);
  assert.equal(potsError(pots(51)), 'Je kunt hoogstens 50 potjes hebben.');
  const parts = pots(50).map(({id, percent}) => ({id, percent}));
  const entry = {id: 'a', cents: 100000, date: '2026-12-01', description: 'x', parts};
  const back = fromBackup(toBackup([entry], {pots: pots(50), oldNames: {}}));
  assert.equal(back.entries[0].parts.length, 50);
  assert.equal(back.settings.pots.length, 50);
});
