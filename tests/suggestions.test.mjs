import {test} from 'node:test';
import assert from 'node:assert/strict';
import {suggestions, nextOrder, SUGGESTIONS, potIcon} from '../app/js/calc.js';

test('toont de eerste drie vrije namen uit de volgorde', () => {
  assert.deepEqual(suggestions([], ['Auto', 'Studie', 'Cadeaus', 'Vakantie']), ['Auto', 'Studie', 'Cadeaus']);
  assert.deepEqual(suggestions([{name: ' auto '}], ['Auto', 'Studie', 'Cadeaus', 'Vakantie']), ['Studie', 'Cadeaus', 'Vakantie']);
  assert.deepEqual(suggestions(SUGGESTIONS.map(name => ({name}))), []);
});
test('vernieuwen schudt alle namen en zet de getoonde achteraan', () => {
  const shown = ['Vakantie', 'Noodfonds', 'Cadeaus'];
  let seed = 1;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const order = nextOrder(shown, random);
  assert.deepEqual([...order].sort(), [...SUGGESTIONS].sort());
  assert.deepEqual(order.slice(-3).sort(), [...shown].sort());
  assert.notDeepEqual(order, nextOrder(shown, random));
  assert.notDeepEqual(order.slice(0, -3), SUGGESTIONS.filter(n => !shown.includes(n)));
});
test('elke suggestie heeft een eigen icoon', () => {
  assert.ok(SUGGESTIONS.length >= 30);
  for (const name of SUGGESTIONS) assert.notEqual(potIcon({id: 'x', name}), 'coin', name);
});
