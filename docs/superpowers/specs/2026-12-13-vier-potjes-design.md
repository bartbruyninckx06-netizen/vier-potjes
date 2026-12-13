# Vier Potjes: ontwerp

Status: goedgekeurd op 13 december 2026. Dezelfde dag gewijzigd: artifact op claude.ai in plaats van een zelf gehoste web-app. "Vier Potjes" is een werknaam.

## Doel

Ik voer mijn inkomsten in en de app verdeelt ze over vier potjes. Per maand wordt alles bewaard, met een totaal erbij, zodat ik niet zelf hoef te rekenen. (De reden is een aanname die nog niet is tegengesproken.) De app wordt meteen gebruikt, vooral op de telefoon.

| Potje | Aandeel |
|---|---|
| Essentials | 50% |
| Growth | 25% |
| Stability | 15% |
| Fun money | 10% |

## Wel, niet, en wat het zou laten mislukken

**Wel**
- Inkomsten invoeren: bedrag, datum (standaard vandaag), optionele omschrijving. Meerdere per maand kan.
- Meteen zien hoeveel naar elk potje gaat.
- Maandoverzicht: totaal inkomen, bedrag per potje, lijst van inkomsten. Vorige en volgende maand bekijken.
- Jaartotaal van het getoonde jaar: inkomen en per potje.
- Een invoer wijzigen of verwijderen (verwijderen vraagt om bevestiging).
- Dezelfde gegevens op telefoon en pc.
- Reservekopie bewaren als bestand en weer terugzetten.

**Niet (nu)**
- Uitgaven bijhouden of saldo per potje.
- Percentages aanpassen.
- Werken zonder internet.
- Bankkoppeling, delen met anderen.

**Mislukt als**
- invoeren meer is dan een paar tikken;
- de vier bedragen samen niet exact het inkomen zijn;
- gegevens stilletjes verdwijnen;
- iemand anders de bedragen kan zien.

## Scherm

```
  ‹   December 2026   ›
  Inkomen          € 2.000,00

  Essentials  50%  € 1.000,00
  Growth      25%  €   500,00
  Stability   15%  €   300,00
  Fun money   10%  €   200,00

  Inkomsten
  13/12  Loon      € 2.000,00

  [ + Inkomst toevoegen ]

  Totaal 2026 (per potje)
  Reservekopie bewaren | terugzetten
```

## Regels

- Taal Nederlands, munt euro, notatie `nl-BE`. Komma en punt worden allebei als decimaalteken aanvaard.
- Alleen bedragen groter dan nul, hoogstens twee decimalen. Anders een duidelijke melding en niets opslaan.
- Rekenen in hele centen. Elk potje wordt per inkomst naar beneden afgerond; de overblijvende centen gaan naar Essentials.
- Maand- en jaartotalen zijn de som van de per inkomst berekende bedragen.
- De maand van een inkomst volgt uit de datum.
- Een reservekopie terugzetten voegt de inkomsten toe en werkt bestaande bij; het wist niets. Een ongeldig bestand wijzigt niets.

## Aanpakken

1. **Webpagina op de computer.** Eenvoudigst; werkt alleen op die pc.
2. **Web-app via GitHub Pages.** Eigen icoontje, werkt offline, bedragen blijven op het toestel; GitHub-account nodig, telefoon en pc apart.
3. **Web-app met eigen account en database.** Overal dezelfde gegevens; veel werk.
4. **Artifact op claude.ai (gekozen).** Overal dezelfde gegevens zonder eigen server of login; bedragen staan online bij Claude, inloggen en internet nodig.

Gekozen: eerst 2, daarna gewisseld naar 4, omdat die de voordelen van 3 geeft zonder het werk en niets kwijtraakt met een nieuwe telefoon.

## Hoe

- Artifact, privé (alleen de eigenaar).
- Gewone HTML, CSS en JavaScript, zonder bibliotheken.
- Opslag in de database van het artifact, in het privédeel van de gebruiker (`data/users/<id>`), één document per inkomst.
- Rekenlogica apart van het scherm, met automatische tests.
- Op de telefoon: de link openen, ingelogd op claude.ai, en als snelkoppeling bewaren.

## Aan de bouwer overgelaten

Kleuren, indeling van het invoerformulier en de mappenstructuur.

## Uitbreiding: potjes zelf aanpassen

Status: goedgekeurd op 13 december 2026. Vervangt "Percentages aanpassen" onder "Niet (nu)" en de vaste tabel bovenaan; die tabel wordt de startverdeling.

**Doel.** Potjes toevoegen, verwijderen, hernoemen en percentages wijzigen.

**Regels**
- Knop "Potjes aanpassen" opent een scherm met per potje een naam en een percentage, plus toevoegen en verwijderen.
- Bewaren kan alleen als het samen 100% is. Hele percentages, elk minstens 1. Hoogstens 50 potjes. Namen zijn niet leeg, hoogstens 30 tekens en verschillend.
- Zijn percentages of potjes gewijzigd (niet alleen namen) en zijn er al inkomsten, dan vraagt de app: "Alleen nieuwe inkomsten" of "Alle inkomsten". "Alle" vraagt een extra bevestiging, want de oude verdeling is daarna weg.
- "Nieuw" betekent: na de wijziging ingevoerd, welke datum je ook kiest.
- Een bestaande inkomst wijzigen behoudt haar eigen verdeling.
- Een nieuwe naam geldt overal.
- Een verwijderd potje blijft zichtbaar in maanden en jaren waarin er geld in zit.
- Restcenten gaan naar het eerste potje.
- Alle standaardnamen zijn Nederlands: Noodzakelijk, Groei, Stabiliteit, Plezier. Ongewijzigde Engelse namen van vroeger worden vertaald.
- Bestaande inkomsten krijgen de startverdeling. De reservekopie bevat ook de potjes; oude reservekopieën blijven bruikbaar.

**Aanpakken**
1. **Elke inkomst onthoudt haar eigen verdeling (gekozen).** Geschiedenis kan niet ongemerkt veranderen; "alle inkomsten" herschrijft ze een voor een.
2. **Verdelingen apart bewaren met een begindatum.** Minder herschrijven, maar "nieuw" hangt dan aan de datum en teruggedateerde inkomsten worden verwarrend.

## Uitbreiding: jaaroverzicht en instellingen

Status: goedgekeurd op 13 december 2026.

- Tik op de maandnaam: jaaroverzicht met twaalf maanden (inkomen per maand, "—" als er niets is), pijlen voor het jaar, en het jaartotaal per potje. Tik op een maand en de app springt erheen.
- Tandwiel: instellingen met "Potjes aanpassen", reservekopie bewaren en terugzetten, en weergave (automatisch, licht, donker; per toestel onthouden).
- Het jaartotaal, "Potjes aanpassen" en de reservekopie verdwijnen van het hoofdscherm.
