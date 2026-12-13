# Vier Potjes

Verdeelt inkomsten over potjes die je zelf instelt ("Potjes aanpassen"). Startverdeling: Noodzakelijk 50%, Groei 25%, Stabiliteit 15% en Plezier 10%. Met uitgaven en saldo per potje, spaardoelen en een jaaroverzicht.

Dezelfde code in `app/` draait op twee manieren:

- **Als website** (GitHub Pages): de gegevens staan in de browser van je toestel. Telefoon en pc staan los van elkaar.
- **Als privé-artifact op claude.ai**: de gegevens staan in het privédeel van de artifact-database.

## Online zetten

1. Zet in de repository op GitHub bij Settings → Pages de bron op "GitHub Actions".
2. Stuur de code naar de tak `main`. De tests draaien en daarna komt `app/` online.

Elke volgende wijziging op `main` komt vanzelf online.

## Reservekopie

Onder Instellingen: "Reservekopie opslaan" maakt een bestand, "Reservekopie terugzetten" voegt de inhoud van zo'n bestand toe. Terugzetten wist niets. Zo verhuis je ook je gegevens van de ene versie of het ene toestel naar het andere.

## Ontwikkelen

    npm test                        # tests
    npm start                       # http://127.0.0.1:4173, met een nagemaakte claude.ai
    node tools/serve.mjs --web      # http://127.0.0.1:4174, zoals de website

Publiceer alleen de inhoud van `app/`, nooit `tools/`.
