import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_SETTINGS, split, totals, potRows, potsError, sharesDiffer, replacePots, suggestions} from '../app/js/calc.js';
import {connect, toBackup, fromBackup} from '../app/js/store.js';
import {createFakeClaude} from '../tools/fake-claude.js';

const two = [{id: 'a', name: 'Sparen', percent: 70}, {id: 'b', name: 'Rest', percent: 30}];
const parts = two.map(({id, percent}) => ({id, percent}));
const old = {id: 'o', cents: 10000, date: '2026-11-01', description: ''};
const neu = {id: 'n', cents: 10000, date: '2026-12-01', description: '', parts};
const next = store => new Promise(res => { const stop = store.watch(s => { res(s); queueMicrotask(() => stop()); }, () => {}); });

test('verdeelt volgens eigen verdeling, rest naar het eerste potje', () =>
  assert.deepEqual(split(101, parts), {a: 71, b: 30}));
test('totalen mengen oude en nieuwe verdeling', () =>
  assert.deepEqual(totals([old, neu]).pots, {essentials: 5000, growth: 2500, stability: 1500, fun: 1000, a: 7000, b: 3000}));
test('verwijderd potje blijft zichtbaar zolang er geld in zit', () => {
  const settings = replacePots(DEFAULT_SETTINGS, two);
  const rows = potRows([old], settings);
  assert.deepEqual(rows.map(r => r.name), ['Sparen', 'Rest', 'Noodzakelijk', 'Groei', 'Stabiliteit', 'Plezier']);
  assert.deepEqual(rows.map(r => r.percent), [null, null, 50, 25, 15, 10]);
  assert.deepEqual(potRows([], settings).map(r => [r.name, r.percent]), [['Sparen', 70], ['Rest', 30]]);
});
test('gemengde percentages tonen geen percentage', () => {
  const changed = {...neu, parts: [{id: 'essentials', percent: 100}]};
  assert.equal(potRows([old, changed], DEFAULT_SETTINGS)[0].percent, null);
});
test('controle van potjes', () => {
  assert.equal(potsError(two), null);
  const bad = [[], [{...two[0], percent: 100}, {...two[1], percent: 0}], [two[0]],
    [{...two[0], percent: 70.5}, {...two[1], percent: 29.5}], [{...two[0], name: ' '}, two[1]],
    [{...two[0], name: 'x'.repeat(31)}, two[1]], [two[0], {...two[1], name: 'sparen'}],
    Array.from({length: 51}, (_, i) => ({id: `p${i}`, name: `p${i}`, percent: 2}))];
  for (const pots of bad) assert.equal(typeof potsError(pots), 'string', JSON.stringify(pots));
});
test('alleen een naam wijzigen verandert de verdeling niet', () => {
  assert.equal(sharesDiffer(two, [{...two[0], name: 'Anders'}, two[1]]), false);
  assert.equal(sharesDiffer(two, [{...two[0], percent: 60}, {...two[1], percent: 40}]), true);
  assert.equal(sharesDiffer(two, [{...two[0], id: 'c'}, two[1]]), true);
});
test('instellingen bewaren en lezen, niet als inkomst geteld', async () => {
  const store = await connect(createFakeClaude());
  assert.deepEqual((await next(store)).settings, DEFAULT_SETTINGS);
  const settings = replacePots(DEFAULT_SETTINGS, two);
  await store.putSettings(settings);
  await store.put(neu);
  const data = await next(store);
  assert.deepEqual([data.settings, data.entries, data.skipped, data.settingsBroken], [settings, [neu], 0, false]);
});
test('onleesbare instellingen worden gemeld', async () => {
  const claude = createFakeClaude();
  const db = await claude.use('db');
  await db.collection('data/users/lokaal').doc('instellingen').set({pots: 'kapot'});
  assert.equal((await next(await connect(claude))).settingsBroken, true);
});
test('reservekopie bevat de potjes en oude kopieën werken nog', () => {
  const settings = replacePots(DEFAULT_SETTINGS, two);
  assert.deepEqual(fromBackup(toBackup([neu], settings)), {entries: [neu], expenses: [], settings});
  const v1 = fromBackup(JSON.stringify({app: 'vier-potjes', version: 1, entries: [old]}));
  assert.equal(v1.settings, null);
  assert.equal(v1.entries[0].parts.length, 4);
  assert.equal(fromBackup(toBackup([{...neu, parts: [{id: 'a', percent: 50}]}], settings)), null);
  assert.equal(fromBackup(toBackup([neu], {pots: [], oldNames: {}})), null);
});
test('stelt drie potjes voor en laat bestaande namen weg', () => {
  assert.deepEqual(suggestions(DEFAULT_SETTINGS.pots), ['Vakantie', 'Noodfonds', 'Cadeaus']);
  assert.deepEqual(suggestions([{name: ' vakantie '}]), ['Noodfonds', 'Cadeaus', 'Auto']);
});
test('bewaarde Engelse standaardnamen worden Nederlands, eigen namen blijven', async () => {
  const claude = createFakeClaude();
  const collection = (await claude.use('db')).collection('data/users/lokaal');
  await collection.doc('instellingen').set({
    pots: [{id: 'essentials', name: 'Essentials', percent: 50}, {id: 'growth', name: 'Sparen', percent: 25},
           {id: 'stability', name: 'Stability', percent: 15}, {id: 'x', name: 'Stabiliteit', percent: 10}],
    oldNames: {fun: 'Fun money'},
  });
  const data = await next(await connect(claude));
  assert.equal(data.settingsBroken, false);
  // "Stability" blijft staan: een ander potje heet al "Stabiliteit".
  assert.deepEqual(data.settings.pots.map(p => p.name), ['Noodzakelijk', 'Sparen', 'Stability', 'Stabiliteit']);
  assert.deepEqual(data.settings.oldNames, {fun: 'Plezier'});
});
