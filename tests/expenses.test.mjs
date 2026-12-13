import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cardRows, spentIn, DEFAULT_SETTINGS, DEFAULT_PARTS} from '../app/js/calc.js';
import {connect, toBackup, fromBackup} from '../app/js/store.js';
import {createFakeClaude} from '../tools/fake-claude.js';

const income = (id, date, cents, parts = DEFAULT_PARTS) => ({id, date, cents, description: '', parts});
const out = (id, date, cents, pot) => ({id, date, cents, description: 'Winkel', pot});
const entries = [income('a', '2026-10-25', 10000), income('b', '2026-11-25', 10000)];
const expenses = [out('x', '2026-11-02', 1200, 'fun'), out('y', '2026-12-05', 5000, 'fun')];
const fun = (month, list = expenses, items = entries) => cardRows(items, list, DEFAULT_SETTINGS, month).find(r => r.id === 'fun');
const pick = ({received, spent, balance}) => ({received, spent, balance});

test('het saldo loopt door tot en met de getoonde maand', () => {
  assert.deepEqual(pick(fun('2026-10')), {received: 1000, spent: 0, balance: 1000});
  assert.deepEqual(pick(fun('2026-11')), {received: 1000, spent: 1200, balance: 800});
});
test('meer uitgeven dan erin zit geeft een negatief saldo', () =>
  assert.deepEqual(pick(fun('2026-12')), {received: 0, spent: 5000, balance: -4200}));
test('een verwijderd potje blijft zolang er iets in zit', () => {
  const settings = {pots: DEFAULT_SETTINGS.pots.filter(p => p.id !== 'fun'), oldNames: {fun: 'Plezier'}};
  const row = cardRows(entries, [], settings, '2026-12').find(r => r.id === 'fun');
  assert.deepEqual([row.name, row.balance, row.percent], ['Plezier', 2000, null]);
  const empty = [out('z', '2026-11-01', 2000, 'fun')];
  assert.equal(cardRows(entries, empty, settings, '2026-12').some(r => r.id === 'fun'), false);
  assert.equal(cardRows(entries, empty, settings, '2026-11').some(r => r.id === 'fun'), true);
});
test('uitgaven van een periode', () => {
  assert.equal(spentIn(expenses, '2026'), 6200);
  assert.equal(spentIn(expenses, '2026-11'), 1200);
});

const next = store => new Promise(res => { const stop = store.watch(s => { res(s); queueMicrotask(() => stop()); }, () => {}); });
test('een uitgave bewaren, lezen en verwijderen', async () => {
  const store = await connect(createFakeClaude());
  await store.put(entries[0]);
  await store.putExpense(expenses[0]);
  const data = await next(store);
  assert.deepEqual(data.expenses, [expenses[0]]);
  assert.deepEqual(data.entries, [entries[0]]);
  assert.equal(data.skipped, 0);
  await store.remove('x');
  assert.deepEqual((await next(store)).expenses, []);
});
test('uitgaven gaan mee in de reservekopie', () => {
  const back = fromBackup(toBackup(entries, DEFAULT_SETTINGS, expenses));
  assert.deepEqual(back.expenses, expenses);
  assert.equal(back.entries.length, 2);
});
test('foute uitgaven worden geweigerd; oude kopieën blijven bruikbaar', () => {
  for (const bad of [[{...expenses[0], cents: 0}], [{...expenses[0], pot: ''}], [{...expenses[0], id: 'a'}]])
    assert.equal(fromBackup(toBackup(entries, DEFAULT_SETTINGS, bad)), null);
  const old = JSON.stringify({app: 'vier-potjes', version: 2, settings: DEFAULT_SETTINGS, entries});
  assert.deepEqual(fromBackup(old).expenses, []);
});
