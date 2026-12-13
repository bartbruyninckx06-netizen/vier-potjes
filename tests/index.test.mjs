import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html = readFileSync(new URL('../app/index.html', import.meta.url), 'utf8');
const tag = id => html.match(new RegExp(`<[^>]*id="${id}"[^>]*>`))[0];

test('voor het script loopt: geen "geen inkomsten" en geen werkende knoppen', () => {
  assert.match(tag('empty'), /\shidden/);
  assert.match(tag('add'), /\sdisabled/);
  assert.match(tag('import'), /\sdisabled/);
  assert.match(html, /id="status"[^>]*>Gegevens laden…</);
});
