# Vier Potjes: uitgaven, spaardoelen, herhalen en grafiek

Status: wacht op goedkeuring (13 december 2026). Vervangt "Uitgaven bijhouden of saldo per potje" onder "Niet (nu)" in `2026-12-13-vier-potjes-design.md`.

## Doel

De app verdeelt nu alleen wat binnenkomt. Ik wil ook zien wat er nog in elk potje zit, naar een spaardoel toewerken, mijn loon snel opnieuw invoeren en mijn maanden vergelijken. (Dat het loonmoment het belangrijkste gebruik is, is een aanname.)

## Wel, niet, en wat het zou laten mislukken

**Wel:** in deze volgorde, elk apart werkend en online voor het volgende begint: (1) zelfde loon als vorige maand, (2) uitgaven en saldo, (3) spaardoel, (4) grafiek.

**Niet:** geld verschuiven tussen potjes, automatisch terugkerende boekingen, eigen categorieën naast de potjes, bankkoppeling.

**Mislukt als** een uitgave invoeren meer dan een paar tikken kost, een saldo niet tot op de cent klopt, of bestaande gegevens veranderen of verdwijnen.

## 1. Zelfde als vorige maand

- Op het hoofdscherm, onder "+ Inkomst toevoegen": knop "Zelfde als vorige maand · € 2.280,05".
- Alleen zichtbaar als de getoonde maand nog geen inkomst heeft, de maand ervoor wel, en de getoonde maand niet in de toekomst ligt.
- Eén tik bewaart een kopie van de grootste inkomst van de vorige maand (bedrag en omschrijving), met de huidige verdeling.
- Datum: vandaag als de getoonde maand de huidige is, anders dezelfde dag in de getoonde maand (of de laatste dag als die niet bestaat).

## 2. Uitgaven en saldo

- **Saldo** van een potje = alles wat het ooit kreeg min alles wat eruit ging, tot en met het einde van de getoonde maand. Het saldo blijft dus staan van maand tot maand.
- Kaartje op het hoofdscherm: groot het saldo, klein "+ € 342,00 · − € 42,00" voor de getoonde maand.
- Een uitgave hoort bij precies één potje en heeft een bedrag (groter dan nul, zoals bij inkomsten), datum (standaard vandaag) en optionele omschrijving.
- Tik op een kaartje: venster van dat potje met saldo, "+ Uitgave", en de uitgaven van dat potje in de getoonde maand (tik om te wijzigen of te verwijderen).
- Meer uitgeven dan er in zit mag. Het saldo is dan negatief, rood, met "te veel uitgegeven".
- Een verwijderd potje blijft zichtbaar zolang er een saldo of een beweging in de maand is, zodat je het nog kunt leegmaken.
- "Alle inkomsten opnieuw verdelen" (bestaand) verandert de saldi; uitgaven blijven bij hun potje.
- Jaarvenster: naast het inkomen ook het totaal uitgegeven in dat jaar. De bedragen per potje blijven wat het potje kreeg.

## 3. Spaardoel

- In het venster van een potje: "Spaardoel" instellen, wijzigen of wissen (bedrag in euro).
- Kaartje: voortgangsbalk met "€ 300,00 van € 1.500,00". Venster: "nog € 1.200,00, ongeveer 4 maanden".
- De schatting gebruikt het gemiddelde dat het potje kreeg in de laatste drie maanden met inkomsten, uitgaven niet meegerekend. Zonder inkomsten geen schatting.
- Saldo op of boven het doel: "Doel bereikt".

## 4. Grafiek

- Bovenaan het jaarvenster: per maand twee staafjes, inkomen en uitgaven, in de gekozen kleur (vol en licht), met een legende.
- Zelf getekend (HTML/CSS), geen bibliotheek. De bedragen staan ook als tekst bij de maanden eronder.

## Aanpakken

**Saldo**
1. **Doorlopend (gekozen).** Eenvoudig te begrijpen, spaardoelen groeien vanzelf. Oude inkomsten tellen mee; wat daarvan al uitgegeven is, voer je als uitgave in.
2. **Elke maand op nul.** Spaardoelen kunnen dan niet groeien.
3. **Per potje kiezen.** Flexibelst, maar een extra keuze bij elk potje.

**Opslag van uitgaven**
1. **Eigen document per uitgave, in dezelfde verzameling als de inkomsten (voorstel).** `{type: 'expense', cents, date, description, pot}`. Bestaande documenten veranderen niet.
2. Alle uitgaven in één document. Loopt vol en overschrijft elkaar tussen toestellen.

## Hoe

- Spaardoel als optioneel veld `goal` (centen) bij het potje in de instellingen.
- Reservekopie wordt versie 3, met uitgaven en doelen; versie 1 en 2 blijven terug te zetten.
- Rekenen in `calc.js` met tests, zoals nu.

## Aan de bouwer overgelaten

Indeling van het potjesvenster, de teksten van meldingen en de afmetingen van de grafiek, in de bestaande stijl.
