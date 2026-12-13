import {test} from 'node:test';
import assert from 'node:assert/strict';
import {yearOverview} from '../app/js/calc.js';

test('twaalf maanden met het inkomen per maand', () => {
  const months = yearOverview([
    {cents: 100, date: '2026-11-01'}, {cents: 50, date: '2026-11-30'},
    {cents: 7, date: '2026-12-31'}, {cents: 999, date: '2027-11-01'},
  ], '2026');
  assert.equal(months.length, 12);
  assert.deepEqual(months[0], {month: '2026-01', income: 0, spent: 0});
  assert.deepEqual(months[10], {month: '2026-11', income: 150, spent: 0});
  assert.deepEqual(months[11], {month: '2026-12', income: 7, spent: 0});
});

test('uitgaven worden per maand geteld', () => {
  const months = yearOverview([], '2026', [
    {cents: 30, date: '2026-03-02'}, {cents: 12, date: '2026-03-20'}, {cents: 99, date: '2025-03-01'},
  ]);
  assert.deepEqual(months[2], {month: '2026-03', income: 0, spent: 42});
});
