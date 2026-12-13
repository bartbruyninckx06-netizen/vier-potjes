import {test} from 'node:test';
import assert from 'node:assert/strict';
import {goalInfo, storedPot, replacePots, DEFAULT_SETTINGS, DEFAULT_PARTS} from '../app/js/calc.js';
import {toBackup, fromBackup} from '../app/js/store.js';

const income = (date, cents) => ({id: date, date, cents, description: '', parts: DEFAULT_PARTS});
// Plezier krijgt 10%: 10, 20 en 33 euro in de laatste drie maanden met inkomsten.
const entries = [income('2026-06-25', 900000), income('2026-09-25', 10000), income('2026-10-25', 20000), income('2026-12-01', 33000)];
const info = (balance, goal, month = '2026-12') => goalInfo(entries, 'fun', balance, goal, month);

test('schat de maanden uit de laatste drie maanden met inkomsten, naar boven afgerond', () =>
  assert.deepEqual(info(1000, 11000), {left: 10000, months: 5}));
test('later dan de getoonde maand telt niet mee', () =>
  assert.deepEqual(goalInfo(entries, 'fun', 0, 45000, '2026-06'), {left: 45000, months: 1}));
test('bereikt of erover: niets meer nodig', () => {
  assert.deepEqual(info(5000, 5000), {left: 0, months: 0});
  assert.deepEqual(info(9000, 5000), {left: 0, months: 0});
});
test('zonder inkomsten geen schatting', () =>
  assert.deepEqual(goalInfo([], 'fun', 0, 5000, '2026-12'), {left: 5000, months: null}));
test('alleen een geldig doel wordt bewaard', () => {
  const pot = {id: 'fun', name: 'Plezier', percent: 10};
  assert.equal(storedPot({...pot, goal: 150000}).goal, 150000);
  for (const goal of [0, -1, 1.5, '100', undefined]) assert.equal('goal' in storedPot({...pot, goal}), false);
});
test('een doel overleeft de reservekopie en het bewaren van potjes', () => {
  const pots = DEFAULT_SETTINGS.pots.map(p => p.id === 'fun' ? {...p, goal: 150000} : p);
  const settings = replacePots(DEFAULT_SETTINGS, pots);
  assert.equal(settings.pots.find(p => p.id === 'fun').goal, 150000);
  assert.equal(fromBackup(toBackup([], settings)).settings.pots.find(p => p.id === 'fun').goal, 150000);
});
