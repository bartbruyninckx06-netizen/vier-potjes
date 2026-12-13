# Uitgaven, spaardoelen, herhalen en grafiek: bouwplan

**Spec:** `docs/superpowers/specs/2026-12-13-uitgaven-doelen-design.md` (goedgekeurd op 13 december 2026).
**Uitvoering:** in deze sessie, per taak test eerst, dan bouwen, controleren in de lokale versie, vastleggen en online zetten.
**Vast:** gewone HTML/CSS/ES-modules, geen bibliotheken, hele centen, `nl-BE`, Nederlands. Bestaande documenten veranderen niet.

## Taak 1: zelfde als vorige maand
- `calc.js`: `repeatable(entries, month, today)` → `null` of `{cents, description, date}`.
- Tests `tests/repeat.test.mjs`: lege maand na maand met inkomsten geeft de grootste; `null` bij gevulde maand, lege vorige maand of toekomst; datum is vandaag of dezelfde dag, begrensd op de laatste dag.
- Scherm: knop `#repeat` onder `#add`.

## Taak 2: uitgaven en saldo
- `calc.js`: `cardRows(entries, expenses, settings, month)` → `[{id, name, icon, percent, received, spent, balance}]`; `spentIn(expenses, prefix)`.
- `store.js`: uitgave `{type: 'expense', cents, date, description, pot}`; `putExpense`; reservekopie versie 3; `fromBackup` geeft ook `expenses`.
- Tests `tests/expenses.test.mjs`: saldo loopt door tot en met de maand, mag negatief; verwijderd potje met saldo blijft; uitgave heen en terug door opslag en reservekopie; versie 1 en 2 blijven leesbaar.
- Scherm: kaartjes zijn knoppen; potjesvenster `#pot-dialog`; het bestaande formulier dient ook voor uitgaven; jaarvenster toont "Uitgegeven".

## Taak 3: spaardoel
- `calc.js`: `goalInfo(entries, potId, balance, goal, month)` → `{left, months}`; `storedPot` bewaart een geldig `goal`.
- Tests `tests/goal.test.mjs`: schatting uit de laatste drie maanden met inkomsten, afgerond naar boven; geen schatting zonder inkomsten; bereikt geeft `left: 0`; ongeldig doel valt weg; doel overleeft de reservekopie.
- Scherm: balk op het kaartje, doel instellen in het potjesvenster.

## Taak 4: grafiek
- `calc.js`: `yearOverview(entries, year, expenses)` geeft ook `spent`.
- Test: uitgaven per maand geteld.
- Scherm: staafjes bovenaan het jaarvenster, legende, bedragen bij de maanden.

## Aandachtspunten bij het nakijken
- Dubbel tikken maakt geen dubbele boeking.
- Potjes bewaren of herschikken mag een spaardoel niet wissen.
- Reservekopie terugzetten voegt uitgaven toe zonder iets te wissen.
- Negatief saldo en heel grote bedragen passen op een smal scherm.
