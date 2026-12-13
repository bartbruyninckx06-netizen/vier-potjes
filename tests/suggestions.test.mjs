import {test} from 'node:test';
import assert from 'node:assert/strict';
import {suggestions, SUGGESTIONS, potIcon} from '../app/js/calc.js';

test('vernieuwen toont de volgende drie en begint daarna opnieuw', () => {
  assert.deepEqual(suggestions([], 0), ['Vakantie', 'Noodfonds', 'Cadeaus']);
  assert.deepEqual(suggestions([], 3), ['Auto', 'Boodschappen', 'Gezondheid']);
  assert.deepEqual(suggestions([], SUGGESTIONS.length), suggestions([], 0));
  const pots = SUGGESTIONS.slice(2).map(name => ({name}));
  assert.deepEqual(suggestions(pots, 3).sort(), ['Noodfonds', 'Vakantie']);
  assert.deepEqual(suggestions(SUGGESTIONS.map(name => ({name})), 0), []);
});
test('elke suggestie heeft een eigen icoon', () => {
  assert.ok(SUGGESTIONS.length >= 30);
  for (const name of SUGGESTIONS) assert.notEqual(potIcon({id: 'x', name}), 'coin', name);
});
