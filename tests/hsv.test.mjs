import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hsvToHex, hexToHsv} from '../app/js/calc.js';

test('tint, felheid en helderheid geven de juiste kleur', () => {
  assert.equal(hsvToHex(0, 1, 1), '#ff0000');
  assert.equal(hsvToHex(120, 1, 1), '#00ff00');
  assert.equal(hsvToHex(240, 1, 1), '#0000ff');
  assert.equal(hsvToHex(0, 0, 1), '#ffffff');
  assert.equal(hsvToHex(200, 1, 0), '#000000');
  assert.equal(hsvToHex(360, 1, 1), '#ff0000');
});
test('een kleur heen en terug blijft dezelfde', () => {
  for (const hex of ['#c0397a', '#289f81', '#1e6fd9', '#5cff4a', '#808080', '#000000', '#ffffff']) {
    const {h, s, v} = hexToHsv(hex);
    assert.equal(hsvToHex(h, s, v), hex);
  }
});
