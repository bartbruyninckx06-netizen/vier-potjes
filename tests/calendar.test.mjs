import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendarDays} from '../app/js/calc.js';

test('de week begint op maandag: december 2026 start op een dinsdag', () => {
  const {blank, days} = calendarDays('2026-12');
  assert.equal(blank, 1);
  assert.equal(days.length, 31);
  assert.deepEqual([days[0], days[30]], ['2026-12-01', '2026-12-31']);
});
test('maandag geeft geen lege vakjes, zondag zes', () => {
  assert.equal(calendarDays('2026-06').blank, 0);
  assert.equal(calendarDays('2026-11').blank, 6);
});
test('schrikkeljaar', () => {
  assert.equal(calendarDays('2028-02').days.length, 29);
  assert.equal(calendarDays('2027-02').days.length, 28);
});
