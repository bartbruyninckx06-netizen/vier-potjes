# Vier Potjes

Verdeelt inkomsten over potjes die je zelf instelt ("Potjes aanpassen"). Startverdeling: Noodzakelijk 50%, Groei 25%, Stabiliteit 15% en Plezier 10%.

De app draait als privé-artifact op claude.ai. De gegevens staan in het privédeel van de artifact-database.

## Op de telefoon

Open de link van het artifact in je browser, log in op claude.ai en kies "Zet op beginscherm".

## Reservekopie

Onderaan de app: "Reservekopie bewaren" maakt een bestand, "Reservekopie terugzetten" voegt de inkomsten uit zo'n bestand toe. Terugzetten wist niets.

## Ontwikkelen

    npm test     # tests
    npm start    # lokaal op http://127.0.0.1:4173, met een nagemaakte database

Publiceer alleen de inhoud van `app/`, nooit `tools/`.
