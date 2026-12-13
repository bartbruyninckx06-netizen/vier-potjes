import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLocal} from '../app/js/local.js';
import {connect} from '../app/js/store.js';
import {DEFAULT_PARTS} from '../app/js/calc.js';

const e = id => ({id, cents: 100, date: '2026-12-13', description: 'Loon', parts: DEFAULT_PARTS});
const memory = () => {
  const map = new Map();
  return {getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), map};
};
const read = store => new Promise((resolve, reject) => {
  const stop = store.watch(data => { resolve(data); queueMicrotask(() => stop()); }, reject);
});

test('gegevens blijven bewaard op het toestel', async () => {
  const storage = memory();
  await (await connect(createLocal(storage))).put(e('a'));
  const later = await connect(createLocal(storage));
  assert.deepEqual((await read(later)).entries, [e('a')]);
  await later.remove('a');
  assert.deepEqual((await read(later)).entries, []);
});
test('twee tabbladen overschrijven elkaar niet', async () => {
  const storage = memory();
  const [one, two] = [await connect(createLocal(storage)), await connect(createLocal(storage))];
  await one.put(e('a'));
  await two.put(e('b'));
  assert.deepEqual((await read(one)).entries.map(x => x.id).sort(), ['a', 'b']);
});
test('onleesbare opslag wordt gemeld en niet overschreven', async () => {
  const storage = memory();
  storage.setItem('vier-potjes-gegevens', '{kapot');
  const store = await connect(createLocal(storage));
  await assert.rejects(read(store));
  await assert.rejects(store.put(e('a')));
  assert.equal(storage.getItem('vier-potjes-gegevens'), '{kapot');
});
test('een volle opslag laat het bewaren mislukken', async () => {
  const storage = {getItem: () => null, setItem: () => { throw new Error('vol'); }};
  await assert.rejects((await connect(createLocal(storage))).put(e('a')));
});
test('reservekopie opslaan is mogelijk', async () =>
  assert.equal(typeof (await createLocal(memory()).use('downloads')).save, 'function'));
