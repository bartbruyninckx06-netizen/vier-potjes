import {test} from 'node:test';
import assert from 'node:assert/strict';
import {moved, matchesSearch, replacePots, sharesDiffer, potRows, DEFAULT_SETTINGS} from '../app/js/calc.js';

test('een potje schuift één plaats, niet voorbij het begin of einde', () => {
  assert.deepEqual(moved(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c']);
  assert.deepEqual(moved(['a', 'b', 'c'], 1, 1), ['a', 'c', 'b']);
  assert.deepEqual(moved(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c']);
  assert.deepEqual(moved(['a', 'b', 'c'], 2, 1), ['a', 'b', 'c']);
});
test('zoeken op een deel van de naam, zonder op hoofdletters te letten', () => {
  assert.equal(matchesSearch('Noodfonds', ' FOND '), true);
  assert.equal(matchesSearch('Noodfonds', ''), true);
  assert.equal(matchesSearch('Noodfonds', 'auto'), false);
});
test('alleen de volgorde veranderen wordt bewaard en is geen nieuwe verdeling', () => {
  const pots = moved(DEFAULT_SETTINGS.pots, 3, -1);
  assert.equal(sharesDiffer(DEFAULT_SETTINGS.pots, pots), false);
  const settings = replacePots(DEFAULT_SETTINGS, pots);
  assert.deepEqual(potRows([], settings).map(p => p.id), ['essentials', 'growth', 'fun', 'stability']);
});
