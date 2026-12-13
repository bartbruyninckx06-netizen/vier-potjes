# Potjes aanpassen: plan

Spec: `docs/superpowers/specs/2026-12-13-vier-potjes-design.md`, "Uitbreiding". Uitvoering: zelf, test eerst, daarna één controleur.

## Vormen
- `Part = {id, percent}`; een inkomst krijgt `parts: Part[]`. Ontbreekt het, dan geldt 50/25/15/10.
- `Settings = {pots: {id, name, percent}[], oldNames: {id: name}}`, document `instellingen` in dezelfde privécollectie.

## Stappen
1. `calc.js`: `DEFAULT_SETTINGS`, `split(cents, parts)`, `totals`, `potRows(entries, settings)`, `potsError(pots)`, `sharesDiffer(a, b)`, `replacePots(settings, pots, oldNames)`.
2. `store.js`: parts controleren, instellingen lezen en bewaren (`putSettings`), reservekopie versie 2 (versie 1 blijft leesbaar).
3. Scherm: "Potjes aanpassen", de vraag nieuwe of alle, bevestiging bij alle. Bij "alle" eerst de inkomsten herschrijven en de instellingen als laatste, zodat opnieuw proberen werkt.
4. Browsertest, controleur, publiceren.

## Aandachtspunten
Onleesbare instellingen nooit overschrijven. Herschrijven dat halverwege mislukt wordt gemeld. Oude inkomsten en reservekopieën blijven werken.
