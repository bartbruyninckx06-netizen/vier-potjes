import {test} from 'node:test';
import assert from 'node:assert/strict';
import {connect, toBackup, fromBackup} from '../app/js/store.js';
import {createFakeClaude} from '../tools/fake-claude.js';
import {DEFAULT_SETTINGS, DEFAULT_PARTS} from '../app/js/calc.js';

const e = {id: 'a', cents: 100, date: '2026-12-13', description: 'Loon', parts: DEFAULT_PARTS};
const next = store => new Promise(res => { const stop = store.watch(s => { res(s); queueMicrotask(() => stop()); }, () => {}); });

test('bewaren, lezen, verwijderen', async () => {
  const store = await connect(createFakeClaude());
  await store.put(e);
  assert.deepEqual(await next(store), {entries: [e], expenses: [], settings: DEFAULT_SETTINGS, settingsBroken: false, ready: true, skipped: 0});
  await store.remove('a');
  assert.deepEqual((await next(store)).entries, []);
});
test('schrijft alleen in het privédeel', async () => {
  const claude = createFakeClaude();
  await (await connect(claude)).put(e);
  assert.deepEqual(claude.paths(), ['data/users/lokaal/a']);
});
test('geen database of gebruiker geeft null', async () =>
  assert.equal(await connect({use: async () => null}), null));
test('cache is niet klaar, fout document blijft staan', async () => {
  const snap = {metadata: {fromCache: true}, docs: [{id: 'x', data: () => ({cents: -1})}]};
  const claude = {use: async n => n === 'user' ? {id: async () => 'u'}
    : {collection: () => ({onSnapshot: cb => { queueMicrotask(() => cb(snap)); return () => {}; }})}};
  assert.deepEqual(await next(await connect(claude)), {entries: [], expenses: [], settings: DEFAULT_SETTINGS, settingsBroken: false, ready: false, skipped: 1});
});
test('reservekopie heen en terug', () => assert.deepEqual(fromBackup(toBackup([e])), {entries: [e], expenses: [], settings: DEFAULT_SETTINGS}));
test('foute reservekopie wordt geheel geweigerd', () => {
  for (const bad of [[e, {...e, id: 'b', cents: -1}], [e, {...e, id: 'b', date: '2026-13-01'}],
                     [e, e], [{...e, id: 'a/b'}], [{...e, cents: 1.5}], [{...e, description: 5}]])
    assert.equal(fromBackup(toBackup(bad)), null);
  assert.equal(fromBackup('hallo'), null);
  assert.equal(fromBackup('{"entries":[]}'), null);
});
