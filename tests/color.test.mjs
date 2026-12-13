import {test} from 'node:test';
import assert from 'node:assert/strict';
import {textOn, isColor} from '../app/js/calc.js';

test('leesbare tekst op de gekozen kleur', () => {
  for (const light of ['#5cff4a', '#ffffff', '#ffd400', '#ff9f1c']) assert.equal(textOn(light), '#0b0b0b', light);
  for (const dark of ['#000000', '#1b2a8a', '#7a00c2', '#a00018']) assert.equal(textOn(dark), '#ffffff', dark);
});
test('alleen zescijferige kleurcodes', () => {
  assert.equal(isColor('#A1b2C3'), true);
  for (const s of ['', null, 'red', '#fff', '#12345g', '#1234567']) assert.equal(isColor(s), false, String(s));
});
