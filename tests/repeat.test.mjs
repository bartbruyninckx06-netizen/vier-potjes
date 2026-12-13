import {test} from 'node:test';
import assert from 'node:assert/strict';
import {repeatable} from '../app/js/calc.js';

const e = (date, cents, description = '') => ({date, cents, description});
const entries = [e('2026-11-25', 228005, 'Loon'), e('2026-11-28', 5000, 'Cadeau'), e('2026-10-25', 999999, 'Bonus')];

test('een lege maand kan de grootste inkomst van de vorige maand overnemen', () => {
  assert.deepEqual(repeatable(entries, '2026-12', '2026-12-13'), {cents: 228005, description: 'Loon', date: '2026-12-13'});
});
test('niets te herhalen bij een gevulde maand, een lege vorige maand of de toekomst', () => {
  assert.equal(repeatable(entries, '2026-11', '2026-12-13'), null);
  assert.equal(repeatable(entries, '2026-09', '2026-12-13'), null);
  assert.equal(repeatable([e('2026-12-01', 100)], '2027-01', '2026-12-13'), null);
});
test('in een vroegere maand: dezelfde dag, hoogstens de laatste van de maand', () => {
  assert.equal(repeatable([e('2027-01-31', 100)], '2027-02', '2027-06-01').date, '2027-02-28');
  assert.equal(repeatable([e('2026-10-05', 100)], '2026-11', '2026-12-13').date, '2026-11-05');
});
