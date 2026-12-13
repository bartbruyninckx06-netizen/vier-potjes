import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ICONS, potIcon, potRows, replacePots, DEFAULT_SETTINGS} from '../app/js/calc.js';
import {toBackup, fromBackup} from '../app/js/store.js';

test('gekozen icoon gaat voor, dan het vaste of dat van de naam, anders het algemene', () => {
  assert.equal(potIcon({id: 'essentials', name: 'Noodzakelijk'}), 'home');
  assert.equal(potIcon({id: 'essentials', name: 'Noodzakelijk', icon: 'car'}), 'car');
  assert.equal(potIcon({id: 'x', name: ' vakantie '}), 'suitcase');
  assert.equal(potIcon({id: 'x', name: 'Iets'}), 'coin');
  assert.equal(potIcon({id: 'x', name: 'Iets', icon: 'bestaat-niet'}), 'coin');
  assert.ok(Object.keys(ICONS).length >= 12);
});

test('het icoon blijft bewaard bij aanpassen, in de potjes en in de reservekopie', () => {
  const pots = DEFAULT_SETTINGS.pots.map((p, i) => i === 3 ? {...p, icon: 'gift'} : {...p});
  const settings = replacePots(DEFAULT_SETTINGS, pots);
  assert.equal(settings.pots[3].icon, 'gift');
  assert.equal('icon' in settings.pots[0], false);
  assert.equal(potRows([], settings)[3].icon, 'gift');
  assert.equal(fromBackup(toBackup([], settings)).settings.pots[3].icon, 'gift');
  const bad = {...settings, pots: settings.pots.map(p => ({...p, icon: 'bestaat-niet'}))};
  assert.equal('icon' in fromBackup(toBackup([], bad)).settings.pots[0], false);
});
