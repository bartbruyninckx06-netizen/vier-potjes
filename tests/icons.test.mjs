import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('pijlen en instellingen zijn tekeningen, geen tekstsymbolen', () => {
  const html = readFileSync(new URL('../app/index.html', import.meta.url), 'utf8');
  assert.equal(/[‹›⚙]/.test(html), false);
});
