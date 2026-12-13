import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseAmount, split, totals, isValidDate, todayISO, shiftMonth, entriesIn, formatEuro} from '../app/js/calc.js';

test('verdeelt 2000 euro', () =>
  assert.deepEqual(split(200000), {essentials: 100000, growth: 50000, stability: 30000, fun: 20000}));
test('restcenten naar essentials', () =>
  assert.deepEqual(split(99), {essentials: 52, growth: 24, stability: 14, fun: 9}));
test('komma en punt als decimaalteken', () => {
  assert.equal(parseAmount('2000'), 200000);
  assert.equal(parseAmount(' € 12,5 '), 1250);
  assert.equal(parseAmount('12.05'), 1205);
});
test('weigert ongeldige bedragen', () => {
  for (const s of ['', '0', '0,00', '-5', '2.000', '2.000,50', '1,234', 'abc', '1e3', '1234567890'])
    assert.equal(parseAmount(s), null, s);
});
test('totalen zijn de som per inkomst', () => {
  const t = totals([{cents: 99}, {cents: 99}]);
  assert.equal(t.income, 198);
  assert.deepEqual(t.pots, {essentials: 104, growth: 48, stability: 28, fun: 18});
});
test('datums', () => {
  assert.equal(isValidDate('2026-02-29'), false);
  assert.equal(isValidDate('2028-02-29'), true);
  assert.equal(todayISO(new Date(2027, 0, 1, 0, 30)), '2027-01-01');
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2027-01', -1), '2026-12');
});
test('filtert op maand en jaar, nieuwste eerst', () => {
  const e = [{id: 'a', date: '2026-11-30'}, {id: 'b', date: '2026-12-01'}, {id: 'c', date: '2027-01-01'}];
  assert.deepEqual(entriesIn(e, '2026-12').map(x => x.id), ['b']);
  assert.deepEqual(entriesIn(e, '2026').map(x => x.id), ['b', 'a']);
});
test('euro-opmaak', () => assert.match(formatEuro(200000), /€\s2\.000,00/));
