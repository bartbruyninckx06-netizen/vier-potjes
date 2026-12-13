# Vier Potjes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Een privé-artifact dat inkomsten over vier potjes verdeelt en per maand en jaar bewaart.

**Architecture:** Statische pagina in `app/` zonder buildstap. `calc.js` rekent, `store.js` praat met de artifact-database, `app.js` doet alleen het scherm. Lokaal vervangt een nagemaakte `window.claude` de echte.

**Tech Stack:** HTML, CSS, JavaScript (ES-modules), `node:test` op Node 25. Geen npm-pakketten.

**Spec:** `docs/superpowers/specs/2026-12-13-vier-potjes-design.md`

## Global Constraints

- Geen bibliotheken, webfonts of externe verzoeken.
- Alle zichtbare tekst in het Nederlands, munt euro, locale `nl-BE`.
- Potjes, in deze volgorde: Essentials 50%, Growth 25%, Stability 15%, Fun money 10%.
- Geld is altijd een geheel aantal centen. Per inkomst naar beneden afronden; de rest gaat naar Essentials.
- Capabilities: precies `{db: {}, user: {}, downloads: true}`. Gegevens alleen onder `data/users/<id>`. Nooit een gedeeld pad.
- In de pagina werken `alert`, `confirm`, `<a download>` en service workers niet. Geen `localStorage` voor gegevens.
- Alle paden in `app/` zijn relatief. Tekst van de gebruiker komt alleen via `textContent` of `value` op het scherm.
- Het artifact blijft privé.
- Commit-berichten eindigen met `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

1. "2.000" getypt als tweeduizend: wordt geweigerd met uitleg, nooit als € 2 bewaard (taak 1).
2. Invoer vlak na middernacht: de standaarddatum is de lokale datum, niet de UTC-datum (taak 1).
3. Gegevens nog niet (of niet volledig) geladen: invoeren staat uit, en er verschijnt nooit "geen inkomsten" terwijl er nog gewacht wordt (taak 2 en 3).
4. Reservekopie met één foute invoer of dubbel id: het hele bestand wordt geweigerd (taak 2).
5. Niet ingelogd of database weigert een bewaaractie: duidelijke melding, ingevulde velden blijven staan (taak 3).

## Bestanden

```
package.json           test- en startscripts
app/index.html         scherm
app/styles.css         opmaak (telefoon eerst)
app/js/calc.js         rekenen, datums, opmaak van bedragen
app/js/store.js        database en reservekopie
app/js/app.js          koppelt scherm aan calc en store
tools/serve.mjs        lokale testserver
tools/fake-claude.js   nagemaakte window.claude voor tests en lokaal
tests/                 calc, store
```

---

### Task 1: Rekenlogica

**Files:**
- Create: `package.json`, `.gitignore`, `app/js/calc.js`
- Test: `tests/calc.test.mjs`

**Interfaces:**
- Produces:
  - `POTS: {id:'essentials'|'growth'|'stability'|'fun', name:string, percent:number}[]`
  - `parseAmount(text: string): number | null` (centen)
  - `split(cents: number): {essentials, growth, stability, fun}`
  - `totals(entries: Entry[]): {income: number, pots: ReturnType<split>}`
  - `Entry = {id: string, cents: number, date: 'YYYY-MM-DD', description: string}`
  - `isValidDate(s: string): boolean`
  - `todayISO(now?: Date): string`
  - `shiftMonth(month: 'YYYY-MM', delta: number): string`
  - `entriesIn(entries: Entry[], prefix: 'YYYY' | 'YYYY-MM'): Entry[]` (nieuwste eerst)
  - `formatEuro(cents: number): string`

- [ ] **Step 1: Project opzetten**

`git init`. `package.json`: `"type": "module"`, scripts `"test": "node --test"` en `"start": "node tools/serve.mjs"`. `.gitignore`: `node_modules/`.

- [ ] **Step 2: Schrijf de falende tests**

```js
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseAmount, split, totals, isValidDate, todayISO, shiftMonth, entriesIn, formatEuro} from '../app/js/calc.js';

test('verdeelt 2000 euro', () =>
  assert.deepEqual(split(200000), {essentials: 100000, growth: 50000, stability: 30000, fun: 20000}));
test('restcenten naar essentials', () =>
  assert.deepEqual(split(99), {essentials: 52, growth: 24, stability: 14, fun: 9}));
test('komma en punt als decimaalteken', () => {
  assert.equal(parseAmount('2000'), 200000);
  assert.equal(parseAmount(' € 12,5 '), 1250);
  assert.equal(parseAmount('12.05'), 1205);
});
test('weigert ongeldige bedragen', () => {
  for (const s of ['', '0', '0,00', '-5', '2.000', '2.000,50', '1,234', 'abc', '1e3', '1234567890'])
    assert.equal(parseAmount(s), null, s);
});
test('totalen zijn de som per inkomst', () => {
  const t = totals([{cents: 99}, {cents: 99}]);
  assert.equal(t.income, 198);
  assert.deepEqual(t.pots, {essentials: 104, growth: 48, stability: 28, fun: 18});
});
test('datums', () => {
  assert.equal(isValidDate('2026-02-29'), false);
  assert.equal(isValidDate('2028-02-29'), true);
  assert.equal(todayISO(new Date(2027, 0, 1, 0, 30)), '2027-01-01');
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2027-01', -1), '2026-12');
});
test('filtert op maand en jaar, nieuwste eerst', () => {
  const e = [{id: 'a', date: '2026-11-30'}, {id: 'b', date: '2026-12-01'}, {id: 'c', date: '2027-01-01'}];
  assert.deepEqual(entriesIn(e, '2026-12').map(x => x.id), ['b']);
  assert.deepEqual(entriesIn(e, '2026').map(x => x.id), ['b', 'a']);
});
test('euro-opmaak', () => assert.match(formatEuro(200000), /€\s2\.000,00/));
```

- [ ] **Step 3: Run** `npm test`. Verwacht: FAIL, `calc.js` bestaat niet.
- [ ] **Step 4: Implementeer `app/js/calc.js`** volgens Interfaces. `parseAmount` rekent vanuit de tekst, niet via kommagetallen; hoogstens 9 cijfers voor de komma.
- [ ] **Step 5: Run** `npm test`. Verwacht: PASS.
- [ ] **Step 6: Commit** `git add -A && git commit -m "Rekenlogica voor de vier potjes"`

### Task 2: Database en reservekopie

**Files:**
- Create: `app/js/store.js`, `tools/fake-claude.js`
- Test: `tests/store.test.mjs`

**Interfaces:**
- Consumes: `Entry`, `isValidDate` uit taak 1.
- Produces:
  - `connect(claude): Promise<Store | null>` (`null` als `db`, `user` of `user.id()` ontbreekt)
  - `Store.watch(onChange: ({entries: Entry[], ready: boolean, skipped: number}) => void, onError: (code: string) => void): () => void`
  - `Store.put(entry: Entry): Promise<void>`, `Store.remove(id: string): Promise<void>`
  - `toBackup(entries: Entry[]): string`, `fromBackup(text: string): Entry[] | null`
  - `createFakeClaude(storage?: Storage): {use(name): Promise<any>}` met `db.collection(path).onSnapshot/doc(id).set/delete`, `user.id()` (`'lokaal'`) en `downloads.save`

Eén document per inkomst: pad `data/users/<id>` + id van de inkomst, inhoud `{cents, date, description}`. `ready` is pas waar bij een snapshot met `metadata.fromCache === false`. Een ongeldig document wordt overgeslagen en geteld in `skipped`, nooit gewist.

Reservekopie: `{"app":"vier-potjes","version":1,"entries":[…]}`. Een geldige invoer heeft een unieke `id` die aan `^[A-Za-z0-9_-]{1,100}$` voldoet, `cents` als geheel getal > 0, een geldige `date` en een `description` als tekst.

- [ ] **Step 1: Schrijf de falende tests**

```js
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {connect, toBackup, fromBackup} from '../app/js/store.js';
import {createFakeClaude} from '../tools/fake-claude.js';

const e = {id: 'a', cents: 100, date: '2026-12-13', description: 'Loon'};
const next = store => new Promise(res => { const stop = store.watch(s => { res(s); queueMicrotask(() => stop()); }, () => {}); });

test('bewaren, lezen, verwijderen', async () => {
  const store = await connect(createFakeClaude());
  await store.put(e);
  assert.deepEqual(await next(store), {entries: [e], ready: true, skipped: 0});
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
  assert.deepEqual(await next(await connect(claude)), {entries: [], ready: false, skipped: 1});
});
test('reservekopie heen en terug', () => assert.deepEqual(fromBackup(toBackup([e])), [e]));
test('foute reservekopie wordt geheel geweigerd', () => {
  for (const bad of [[e, {...e, id: 'b', cents: -1}], [e, {...e, id: 'b', date: '2026-13-01'}],
                     [e, e], [{...e, id: 'a/b'}], [{...e, cents: 1.5}], [{...e, description: 5}]])
    assert.equal(fromBackup(toBackup(bad)), null);
  assert.equal(fromBackup('hallo'), null);
  assert.equal(fromBackup('{"entries":[]}'), null);
});
```

`claude.paths()` is een extraatje van de nepversie: de paden van alle documenten.

- [ ] **Step 2: Run** `npm test`. Verwacht: FAIL, `store.js` bestaat niet.
- [ ] **Step 3: Implementeer `store.js` en `fake-claude.js`.** De nepversie bewaart in `storage` als die is meegegeven, anders in het geheugen. `watch` en `fromBackup` delen dezelfde controle.
- [ ] **Step 4: Run** `npm test`. Verwacht: PASS.
- [ ] **Step 5: Commit** `git add -A && git commit -m "Opslag in de artifact-database en reservekopie"`

### Task 3: Scherm

**Files:**
- Create: `app/index.html`, `app/styles.css`, `app/js/app.js`, `tools/serve.mjs`

**Interfaces:**
- Consumes: alles uit taak 1 en 2.
- Produces: `npm start` serveert `app/` op `http://127.0.0.1:4173` en zet de nep-`window.claude` vóór `app.js`.

Indeling van boven naar beneden: `‹ Maand Jaar ›`, Inkomen, vier potjes (naam, percentage, bedrag), lijst "Inkomsten" (datum, omschrijving, bedrag), knop "+ Inkomst toevoegen", "Totaal {jaar}" (inkomen en per potje), "Reservekopie bewaren" en "Reservekopie terugzetten".

`index.html` begint met `<!DOCTYPE html>`, heeft titel "Vier Potjes" en een `meta name="claude:search"` die de app in twee tot vier zinnen beschrijft, zonder persoonsgegevens.

Gedrag:
- Formulier: Bedrag (`inputmode="decimal"`), Datum (standaard `todayISO()`), Omschrijving (optioneel). Nieuw id via `crypto.randomUUID()`. Tik op een inkomst om te wijzigen; daar staat "Verwijderen" met een bevestiging in de pagina.
- Ongeldig bedrag: "Vul een bedrag groter dan 0 in, zonder punt voor duizendtallen (bv. 2000 of 2000,50)." Ongeldige datum: "Kies een geldige datum."
- Na bewaren springt het scherm naar de maand van die inkomst.
- Bewaren mislukt: "Bewaren is niet gelukt." en de velden blijven staan. Een nieuwe snapshot wijzigt een open formulier niet.
- Zolang niet `ready`: "Gegevens laden…", toevoegen, wijzigen en terugzetten uit. Na 10 seconden: "De gegevens zijn nog niet bereikbaar."
- `connect` geeft `null` of `watch` meldt een fout: "Open deze pagina via claude.ai en log in." met dezelfde knoppen uit.
- `skipped > 0`: melding met het aantal onleesbare inkomsten.
- Reservekopie bewaren via `downloads.save({filename: 'vier-potjes-{todayISO()}.json', data})`; is `downloads` `null`, dan de knop verbergen; weigert de gebruiker, dan niets melden.
- Terugzetten via een bestandsveld: bevestiging in de pagina met het aantal inkomsten, daarna één voor één `put`. Ongeldig bestand: "Dit bestand is geen geldige reservekopie."
- Lege maand (pas als `ready`): "Nog geen inkomsten deze maand."

- [ ] **Step 1: Schrijf `tools/serve.mjs`** (`node:http`, alleen `127.0.0.1`, serveert `app/` en `tools/fake-claude.js`, juiste content-types).
- [ ] **Step 2: Schrijf `index.html`, `styles.css`, `app.js`.** Ontworpen voor 375 px breed, knoppen minstens 44 px hoog, licht en donker via `prefers-color-scheme`.
- [ ] **Step 3: Controleer in de ingebouwde browser** op mobiel formaat, met testbedragen:
  - 2000 toevoegen toont 1.000,00 / 500,00 / 300,00 / 200,00.
  - "2.000" toont de melding en voegt niets toe.
  - Wijzigen, verwijderen en bladeren over de jaargrens werken.
  - Herladen behoudt de gegevens.
  - Geen fouten in de console.
- [ ] **Step 4: Commit** `git add -A && git commit -m "Scherm met maandoverzicht"`

### Task 4: Publiceren als privé-artifact

**Files:**
- Create: `README.md` (lokaal starten, testen, link op de telefoon bewaren, reservekopie)
- Modify: geen

- [ ] **Step 1: Publiceer** `app/index.html`, `app/styles.css` en de drie bestanden in `app/js/` als `index.html`, `styles.css`, `js/*`, titel "Vier Potjes". Nooit `tools/` meesturen.
- [ ] **Step 2: Zet de capabilities** op `{"db": {}, "user": {}, "downloads": true}`.
- [ ] **Step 3: Controleer** dat het artifact privé is en dat de pagina laadt zonder fouten.
- [ ] **Step 4: Schrijf de README en commit** `git add -A && git commit -m "Uitleg"`
- [ ] **Step 5: Vraag de gebruiker** de link op de telefoon te openen, een testinkomst toe te voegen, te controleren of die op de pc verschijnt en ze weer te verwijderen. Zonder die proef is de echte database niet geverifieerd.
