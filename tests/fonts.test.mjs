import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FONTS, fontById, fontStack, fontLinks} from '../app/js/calc.js';

test('de standaard en de gekozen paren', () => {
  assert.deepEqual(FONTS.map(f => f.name), ['Standaard', 'Strak', 'Elegant', 'Stevig', 'Zakelijk', 'Handschrift', 'Krant', 'Bankbiljet']);
  assert.equal(new Set(FONTS.map(f => f.id)).size, FONTS.length);
});
test('een onbekende keuze valt terug op de standaard', () => {
  for (const id of [null, '', 'bestaat-niet']) assert.equal(fontById(id), FONTS[0]);
  assert.equal(fontById('stevig').digits, 'Oswald');
});
test('cijfers eerst, dan de letters', () =>
  assert.equal(fontStack(FONTS[0]), '"Quicksand", "Instrument Sans", system-ui, sans-serif'));
test('de cijferletter wordt alleen voor cijfers geladen', () => {
  const [letters, digits] = fontLinks(fontById('elegant'));
  assert.equal(letters, 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
  assert.ok(digits.startsWith('https://fonts.googleapis.com/css2?family=DM+Serif+Display:wght@400&text='));
  assert.ok(decodeURIComponent(digits).includes('0123456789€.,%/+−-'));
});
