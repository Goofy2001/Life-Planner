# Life Tracker 3.0.0-beta.1

Life Tracker is een persoonlijke planner voor je gewoontes, acties en langetermijndoelen. Je kunt hem als PWA op je telefoon en computer installeren. Je gegevens blijven in je eigen versleutelde kluis.

## Bijwerken vanuit GitHub

Maak in **Instellingen → Back-up downloaden** een versleutelde kopie en laat openstaande wijzigingen synchroniseren. Gebruik je bestaande Life-Planner-map op de branch `main` met dezelfde `.env` en hetzelfde Firebase-project. Sluit na het synchroniseren alle tabbladen en geïnstalleerde exemplaren van de app.

```bash
git pull --ff-only
npm run deploy
```

Git haalt de broncode op. Het tweede commando voert de tests uit, bouwt de app en publiceert naar Firebase. Bij een verse checkout installeer je eerst de pakketten met `npm ci`. Er zijn geen nieuwe afhankelijkheden. **Behoud je database.** De app leest schema 1 tot en met 10. Bij de volgende opslag wordt schema 10 gebruikt. Werk alle apparaten bij voordat je verder gaat met invoeren. Oudere versies kunnen schema 10 niet lezen.

Open daarna de bestaande app met internet. Tik rechtsboven op je profiel en ga naar **Instellingen → Controleer op updates**, kies **Update installeren** als die verschijnt en controleer of je **3.0.0-beta.1** ziet. Sluit zo nodig ook andere open tabbladen met Life Tracker en open de app opnieuw.

## Eén kluis, vier modules

| Scherm | Adres | Wat je hier doet |
| --- | --- | --- |
| Vandaag | `/today` | Dagprioriteit kiezen, open acties bekijken, gewoontes afvinken en schrijven |
| Planner | `/planner` | Agenda, dagplanning, acties en inbox beheren |
| Gewoontes | `/habits` | Dagelijkse routines starten en week-, maand- en kwartaaldoelen bijhouden |
| Doelen | `/goals` | 90-dagencyclus, Mandala, mijlpalen, bucketlist en principes opvolgen |
| Dagboek | `/journal` | Notities, dankbaarheid, reflecties, tijdlijn en jaaroverzicht bekijken |

Open een onderdeel en bewaar het adres als bladwijzer. Ook `/planner/inbox`, `/habits/week`, `/habits/manage` en `/goals/mandala` kun je rechtstreeks openen. Na het ontgrendelen kom je op de gekozen pagina. De link bewaart geen formulierinhoud, zoekopdracht of geselecteerde datum.

Op toestellen die PWA-snelkoppelingen ondersteunen, kun je het appicoon ingedrukt houden om een module te kiezen. De gewone app opent op Vandaag. Alle onderdelen gebruiken dezelfde kluis en werken offline nadat de nieuwe versie online is geladen en de cache klaar is.

## Je planning

De tijdlijn en het weekbord zijn geïnspireerd op [Claude Life Planner](https://github.com/Kimiollie/claude-life-planner). Alle functies werken in Life Tracker zonder een extra account of AI-dienst.

- **Vandaag** zet één actie voorop. Typ je eerste actie direct in het veld en druk op Enter of op **+**. Je eigen dagprioriteit gaat voor, daarna een lopend tijdblok en vervolgens achterstallig werk. Tik op de titel om de planning aan te passen.
- **Planner → Dag** toont de volledige dag. Kies **+ Tijdblok** voor een nieuwe actie of selecteer een actie uit de inbox. De app stelt een vrij halfuur voor. Je kunt één dagprioriteit kiezen. Kies **Zonder tijdstip** om de starttijd te wissen.
- **Start focus** op de uitgelichte actie opent alleen die actie. **Focuslijst** in de dagplanning begint bij je dagprioriteit en gaat daarna door met de andere acties en gewoontes. Zonder dagprioriteit start je de lijst met **Start focus**.
- **Verplaatsen** kan met de greep links van de actie. Sleep naar een dag, een vrij moment of de inbox. Sleep een geplande actie op een ander gepland blok om de startmomenten om te wisselen. Een deadline blijft staan. Met **Ongedaan maken** draai je de laatste wijziging meteen terug.
- **Aanpassen** kan ook door op een blok of de greep te tikken. Kies eventueel **Schuif overlappende blokken door**. Er wordt niets doorgeschoven voorbij middernacht of over een afgerond blok.
- **Dagbudget** stelt de beschikbare minuten per dag in. Laat het veld leeg om het budget te wissen. De app vergelijkt je beschikbare minuten met geplande acties met een duur en vaste gewoontes met een tijdsinschatting. De app meldt overlap en overschrijdingen. Bij afvinken op de geplande dag schat de app de duur vanaf de starttijd. Tik op het afgeronde blok om de duur te corrigeren of te wissen.
- **Planner → Agenda** toont de week met acties, gewoontetellingen en deadlines. Tik op een dag om de details te openen. Je kunt voor de gekozen week een reflectie schrijven of de bestaande reflectie openen.
- **Maand, kwartaal en jaar** tonen acties en streefdatums. Kies een maand of dag om verder in te zoomen. Het kwartaal- en jaaroverzicht toont ook doelen met een streefdatum of gekoppelde acties in die periode.

## In het dagelijks gebruik

- **Vandaag** toont onder de uitgelichte actie maximaal drie andere acties en drie gewoontes. Klap de rest open als je ze nodig hebt. Tik op het rondje voor een gewoonte of op het vierkantje voor een actie. Met **Ongedaan maken** kun je een verkeerde tik meteen herstellen. Tik op de naam voor een hoeveelheid of notitie.
- **Weekplanning** werkt via de datums bovenaan de dagplanning. Kies gisteren om een vergeten gewoonte in te vullen of morgen om een actie te plannen. De pijlen springen een week. De streepjes tellen ingeplande daggewoontes en acties. Vrijblijvende gewoontes en periodedoelen tellen afzonderlijk.
- **Alleen essentieel** beperkt de zichtbare gewoontes en de focuslijst tot je essentiële gewoontes. Acties blijven staan. Stel bij een gewoonte de prioriteit, duur, het dagdeel en eventueel een routine in. De tijd bij Gewoontes is de som van de ingestelde minuten van open daggewoontes.
- **+ Gewoonte** vraagt alleen om een naam. Dagelijks staat al gekozen. Onder **Meer opties** vind je hoeveelheden, startdatum, status, routine, doelen en notities. Tik op het rondje om af te vinken, op de naam voor een registratie en op **⋯** om te bewerken of te pauzeren. Een pauze na een registratie gaat morgen in. Met **Start dagroutine** doorloop je de open daggewoontes van één routine binnen je geselecteerde domein.
- **Planner → Acties → + Actie** start op vandaag, of zonder datum als je vanuit de inbox komt. Kies **Morgen** of **Datum…** om de actie te verplaatsen. Deadline, gekoppelde doelen en subtaken zitten onder **Meer opties**.
- **Doelen** hebben maximaal één zichtbaar principe. Vul het in bij de naam van het doel. Wis de tekst om het principe te archiveren. Bij oudere doelen met meerdere actieve principes blijft het laatst toegevoegde zichtbaar. De overige staan onder **Doelen → Meer → Principes → Zoeken & filters → Archief**.
- **Dagboek** en **Reflecties** hebben een vrij tekstveld. Bij een bestaande reflectie opent de gekozen periode opnieuw dezelfde tekst. De vragen zijn optioneel. Je tijdlijn en jaaroverzicht tonen dagboeknotities en reflecties alleen als je die zelf aanvinkt.
- **Gewoontes** heeft aparte lijsten voor dag, week, maand en kwartaal. Via **Meer** op een telefoon vind je de matrix, het beheer en statistieken. Zoek op naam, routine of gekoppeld doel. In Beheer kun je meerdere gewoontes tegelijk aanpassen.
- **Acties** zonder datum verschijnen in de inbox. Met **⋯** kies je vandaag, morgen of een andere datum. Een verstreken deadline blijft zichtbaar, ook als je de uitvoering verplaatst.
- **Doelen → Zonder stap** toont actieve doelen zonder open actie of actieve gewoonte. Met **+ Actie** leg je direct vast wat je gaat doen en wanneer. Een nieuw doel krijgt de eerste vrije plaats in het gekozen domein. Via **Doelen → Mandala** kies je zelf het vak.
- **90 dagen** verbindt je geselecteerde doelen met acties en gewoontes. Op de laatste dag van een cyclusweek kun je vanuit Vandaag of Doelen evalueren. Je weekreflectie vind je via Dagboek → Reflecties of op het weekbord van Planner.
- Via **Ctrl+K** of **⌘K** zoek je in je ontgrendelde kluis. Privéteksten en gearchiveerde items kun je afzonderlijk opnemen in de resultaten.

Oudere functies en wijzigingen staan in [CHANGELOG.md](CHANGELOG.md).

## 1. Direct proberen zonder Firebase of npm-installatie

Vereist Node.js 22.12 of nieuwer, een recente browser en voldoende opslag. Open een terminal in de projectmap en start de demo.

```bash
npm run demo
```

Open **http://127.0.0.1:4180**. Kies *Lokale demo*, maak een wachtzin aan van minstens 12 tekens en bewerk je profiel. De demo gebruikt geen externe API's. Het is echte lokale opslag, geen tijdelijke mock. Bewaar de wachtzin. De demo werkt offline na de eerste succesvolle PWA-cache-installatie. De lokale HTTP-server bindt uitsluitend aan loopback; deze URL is niet rechtstreeks bereikbaar op je smartphone. Voor smartphonegebruik is HTTPS-hosting aanbevolen.

De browseropslag is gebonden aan de origin (protocol, domein en poort). De demo op 4180, Vite op 5178, preview op 4178 en de Firebase-hosting zijn dus **verschillende lokale opslagplaatsen**. Gebruik een versleutelde back-up om gegevens te verplaatsen. Demo en cloud hebben bovendien gescheiden opslagrecords, ook op dezelfde origin.

## 2. Ontwikkelomgeving en productiebuild

```bash
npm ci
npm run dev
```

Open http://127.0.0.1:5178. Zonder `.env` werkt de lokale demo. Vite dev heeft geen service worker. Voor PWA-testen met de productiebuild:

```bash
npm run build
npm run preview
```

Open http://127.0.0.1:4178. De service worker wordt bij de build gegenereerd. Het eerste bezoek moet online zijn om alle appbestanden te cachen. Voor dagelijks smartphonegebruik installeer je de HTTPS-versie uit stap 3 via het browsermenu (Chrome/Android: App installeren; Safari/iOS: Deel > Zet op beginscherm). Ondersteuning hangt af van browser en OS.

## 3. Eigen Firebase-project instellen (eenmalig)

1. Ga naar https://console.firebase.google.com/ en maak een **nieuw** Life Tracker-project aan als je nog geen project hebt (vrije, unieke project-ID). Heb je fase 1 al geconfigureerd? Gebruik dan datzelfde project en behoud je .env. Hergebruik het Work Tracker-project niet. Google Analytics is niet nodig.
2. Voeg een web-app toe. Open Project settings > General > Your apps en kopieer de Firebase webconfiguratie.
3. Ga naar Authentication > Sign-in method en activeer Google. Kies het support-e-mailadres. Voeg bij Authentication > Settings > Authorized domains indien nodig `localhost` en `127.0.0.1` toe voor lokaal testen. Voeg later alleen je eigen hostingdomein toe; het standaard Firebase-domein wordt doorgaans automatisch toegevoegd.
4. Maak Cloud Firestore aan in productie-/locked mode. Kies een geschikte EU-regio; de regiokeuze is meestal niet wijzigbaar. Gebruik geen testmode en open geen lees-/schrijfrechten.
5. Kopieer `.env.example` naar `.env`. Linux/macOS: `cp .env.example .env`; PowerShell: `Copy-Item .env.example .env`. Vul de webconfig in. Laat geen andere `.env.local` of shellvariabelen met dezelfde VITE-namen de configuratie overschrijven.
6. Heb je nog geen Firebase UID? Vul tijdelijk `VITE_OWNER_UID=setup-owner` in, herstart `npm run dev`, klik Verder met Google en kies uitsluitend je eigen account. De app weigert toegang tot de kluis (verwacht), maar Firebase Authentication registreert het account. Zoek het account bij Authentication > Users, kopieer de exacte UID en vervang `setup-owner` in `.env`. Sluit en herstart Vite. Publiceer nooit met de tijdelijke UID. De Firebase webconfig is publiek bedoeld; de wachtzin en serviceaccount-credentials horen nooit in `.env`.
7. Genereer de eigenaarsregels en projectconfiguratie:

```bash
npm run configure
npm test
npm run test:smoke
npm run test:rules
```

Voor `test:rules` is Java 21 en internet voor de eerste emulator-download nodig. De emulator draait lokaal op poort 8186 met testproject `demo-life-tracker`; hij raakt de productiedatabase niet.

8. Log eenmalig in op de Firebase CLI en deploy:

```bash
npx firebase login
npm run deploy
```

Het deployscript genereert opnieuw de eigenaarregels, voert unit- en emulatortests uit, bouwt Vite en publiceert uitsluitend Firestore Rules + Hosting naar de expliciet ingestelde Life Tracker-project-ID. Controleer de projectnaam/ID in de Firebase Console. Hosting en Firestore hebben gratis quota; controleer het gekozen plan en gebruikslimieten zelf. Er wordt geen project automatisch gemaakt of betalend abonnement afgesloten.

9. Open `https://<jouw-project-id>.web.app`. Meld aan met Google en kies een lange unieke kluiswachtzin. Op een tweede apparaat gebruik je **dezelfde** Google-identiteit en kluiswachtzin. Google-login vervangt de kluiswachtzin niet. Op het tweede apparaat verschijnt na het ophalen van de bestaande cloudkluis alleen het ontgrendelformulier.

## 4. Opslag en synchronisatie

- **Mijn profiel:** naam, geboortedatum (dd-mm-jjjj), visie, bio en optionele lokale profielfoto. Foto's worden verkleind naar 256×256 en lokaal versleuteld; ze worden niet naar Firestore gestuurd en zijn niet opgenomen in de profielback-up.
- **Instellingen:** verbindingsstatus, cloudrevisie, synchronisatie, back-up, herstel, vergrendelen, afmelden en updates.
- Profiel opslaan schrijft eerst naar IndexedDB. Cloudmodus probeert vervolgens te synchroniseren als internet beschikbaar is. Bij herverbinding, openen van de kluis of handmatig synchroniseren wordt opnieuw geprobeerd. Er is geen permanente realtime listener, geen automatische achtergrondsynchronisatie als de app gesloten is.
- Bij twee apparaten met uiteenlopende wijzigingen verschijnt een conflict. Download eerst een lokale back-up en kies daarna bewust de cloudversie of behoud de lokale versie. De volledige kluis is één conflict-eenheid; geen veld-voor-veld merge. Bij een andere cloudwachtzin wordt deze expliciet gevraagd.
- Vergrendelen wist de sleutel uit de actieve appstate; afmelden beëindigt ook de Google-sessie. Een al bekende cloudkluis kan offline worden ontgrendeld zolang de lokale Firebase-sessie en IndexedDB beschikbaar blijven. Eerste cloudlogin vereist internet.

## 5. Back-up en herstel

Instellingen > Back-up downloaden. Bewaar het JSON-bestand en de bijbehorende wachtzin apart. De back-up bevat de volledige versleutelde kluis inclusief alle dagboeken en reflecties, geen plaintext profiel, accountgegevens of foto. De exportdatum en cryptografische metadata zijn zichtbaar.

Om te herstellen: open/maak een kluis, kies Back-up herstellen, selecteer het bestand en geef de **wachtzin van de back-up** in. Na bevestiging wordt de kluis opnieuw versleuteld met de sleutel van de geopende kluis. Cloudmodus synchroniseert vervolgens volgens de normale revisieregels. Herstel is vervangend, geen merge. Een fase 1-back-up bevat geen Mandala; fase 1- en fase 2-back-ups bevatten geen doelmetadata of principes. Herstel van een oudere back-up vervangt deze nieuwe gegevens door lege waarden. Maak vooraf een back-up van de huidige gegevens. Een vergeten wachtzin kan niet worden hersteld; zonder een geldig wachtwoord is ook de back-up niet bruikbaar.

## 6. Geïnstalleerde app

Houd dezelfde hosting-URL en hetzelfde project-ID. De service worker bewaart de bestanden van de huidige versie tot de nieuwe versie klaar is. Als de app na minstens een halfuur terug op de voorgrond komt, controleert hij opnieuw op updates. Een open bewerking voorkomt dat de app zichzelf herlaadt. Sla je wijzigingen op voor je een update installeert. Je lokale kluis in IndexedDB blijft bewaard.

## 7. Tests

| Commando | Wat wordt getest? |
|---|---|
| `npm test` | Tijdblokken, verschuivingen, dagbudget, overstap vanuit schema 9, dagplanning, volgende stappen, grote gewoontelijsten, profielschema, datumnotatie, AES-GCM, verkeerde wachtzin, tampering, back-up, revisiebeslissingen, lokale foto, Mandala, legacy-migratie, doelen, principes, archief, geschiedenis, capaciteit en veilige HTML-weergave, reflecties, periodegrenzen, grote kluis, chunk-integriteit |
| `npm run test:smoke` | HTTP demo, manifest, complete precache, blokkeren van privébestanden (poort 4180 moet vrij zijn) |
| `npm run test:rules` | Toegang eigenaar, afwijzing andere gebruikers/anonymous/non-Google, veldvalidatie, revisies, verboden collecties/lijsten/delete, migratie naar format 2, delen, downgrade en verkleinen |
| `npm run build` | Bundeling met Vite en genereren service worker |

Zie `docs/TESTPLAN.md` voor de functionele eind-tot-eindtests en teststatus, `docs/ARCHITECTUUR.md` voor de beveiligingsarchitectuur.

## 8. Bestanden

- `src/` — JavaScript UI, model, cryptografie, IndexedDB, Firebase adapter en CSS.
- `public/` — PWA manifest en iconen.
- `scripts/` — lokale demo, configure, deploy, update en SW template.
- `firestore.rules.template` — eigenaarregels; `firestore.rules` standaard fail-closed tot configuratie.
- `tests/` — geautomatiseerde unit-, smoke- en Rules-tests.
- `docs/` — technische documentatie en acceptatiechecklist.

Bewaar ook een externe back-up van belangrijke gegevens. Test eerst de Rules, login, build, offline werking, herstel en updates in je eigen omgeving. Geen externe security-audit uitgevoerd.
