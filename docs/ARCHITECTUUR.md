# Technische architectuur — fase 6 alpha.1

**De bestaande fase 1–5-beschrijvingen hieronder zijn historische context. De actuele gegevens- en cloudarchitectuur staat in de sectie Fase 6 onderaan.**

## Componenten en scheiding

Vanilla JavaScript (ES modules), Vite, Firebase Authentication en Cloud Firestore. Geen backendserver vereist buiten Firebase. De demo heeft een dependency-vrije Node HTTP-server die een expliciete bestandsallowlist serveert. Work Tracker wordt niet geïmporteerd en heeft geen gedeelde storage. Firebase appnaam `life-tracker`; Firestore-pad `owners/{uid}/vault/main`; IndexedDB `life-tracker-v1`, store `vaults`; per cloudrecord de scope `cloud:<projectId>:<uid>` en aparte `demo` scope. SW cacheprefix `life-tracker-`. Poorten demo 4180, dev 5178, preview 4178, Firestore emulator 8186.

## Gegevensmodel

Kluis schema 5 (schema 1, 2, 3 en 4 worden bij lezen automatisch gemigreerd): naam, geboortedatum (ISO kalenderdatum intern; dd-mm-jjjj UI), centrale visie, bio, createdAt, updatedAt, acht domeinen met elk acht subdoelen. Elk heeft een stabiele ID, naam en beschrijving. De centrale visie wordt gedeeld met het profiel. Firestore bewaart uitsluitend de envelope (`format`, `salt`, `iv`, `ciphertext`), integer `revision` en server-timestamp `updatedAt`. IndexedDB voegt `baseRev`, `dirty`, lokale `generation` en eventueel de afzonderlijk versleutelde `photo` toe. Auth-email wordt alleen vanuit de SDK in de interface getoond. Foto's worden tot 256px JPEG gereduceerd en nooit geüpload. De PWA-cache bevat uitsluitend statische appbestanden, geen profiel of auth responses.

### Uitvoeringsgegevens (schema 4)

`execution.habits`: stabiele UUID, naam, notities, doel-ID's, aanmaakdatum, chronologisch geordende schema's met ingangsdatum en status, en een sparse map `logs[ISO-datum]` met status, hoeveelheid, opmerking en wijzigingstijd. Gemiste dagen worden niet als afzonderlijke records opgeslagen. Historie wordt afgeleid van het schema dat op de geselecteerde dag geldig was. Quota hebben periodegrenzen op maandag/zondag of kalendermaand en worden bij een schemaovergang gesplitst; het doel per segment is maximaal het aantal mogelijke dagen. Een individuele check-in is de enige invoer per dag en kan handmatig gecorrigeerd worden. Geen auditlog van eerdere versies van een gecorrigeerde check-in.

`execution.actions`: UUID, naam, notities, doel-ID's, status, prioriteit, uitvoerdatum, deadline, subtaken met eigen UUID/afvinkstatus, aanmaak-/wijzigings-/afrondingsdatum en vorige status bij archief. Een actie kan meerdere doelen hebben; koppelingen met mijlpalen volgen in fase 5. Geen aparte cloudcollectie of wijziging aan Security Rules: alles blijft onderdeel van dezelfde envelope. Synchronisatie blijft per volledige kluis, niet per actie/check-in. Bij conflicten moet de gebruiker een versie kiezen.

## Encryptie

Web Crypto: PBKDF2-HMAC-SHA-256 (600.000 iteraties), willekeurige 128-bit salt per kluis, niet-exporteerbare AES-256-GCM CryptoKey, willekeurige 96-bit IV bij elke versleuteling, vaste versioned associated data voor profiel en aparte associated data voor lokale foto. De sleutel en wachtzin worden niet persistent opgeslagen. Het wachtwoord is niet automatisch gelijk aan Google-login. Lange unieke wachtzin aanbevolen; PBKDF2 voorkomt geen brute-force van zwakke wachtzinnen. De app versleutelt alle profielvelden, niet alleen toekomstige gevoelige velden. Formaat 1 legt de algoritmeparameters vast; verander deze niet zonder expliciete migratie.

Dreigingsmodel: bescherming tegen inzage in opgeslagen profiel door iemand zonder wachtzin, waaronder iemand met enkel een databasexport. UID, timestamps, revisies, payloadgrootte en Firebase-identiteitsmetadata zijn niet versleuteld. Dit beschermt niet tegen een gecompromitteerd toestel, malware, een aangepaste hostingbuild, XSS of actieve toegang tot de geopende app. JavaScript kan geheugen niet gegarandeerd wissen. Geen recovery key, auto-lock timer, wachtzinwijziging, cryptografische audit, CSP-hardening of beveiligde hardware-opslag in deze alpha. Een aanvaller met Firebase-adminrechten kan gegevens verwijderen of terugzetten; AES-GCM authenticeert inhoud, geen volledige rollbackpreventie. Maak back-ups. Google Auth-persistentie is browser-local zodat offline toegang tot een eerder bekende cloudkluis mogelijk blijft; de wachtzin blijft vereist. Intrekking van Google-sessies wordt niet onmiddellijk offline afgedwongen.

## Autorisatie

Rules zijn standaard fail-closed. `npm run configure` genereert de vaste UID uit `.env` en valideert de Firebase-project-ID (geen verplicht prefix). Rules vereisen een geauthenticeerde Google-provider, exacte geconfigureerde UID en overeenkomend pad. Get is toegestaan voor alleen dat document; list/delete en alle overige paden zijn verboden. Create vereist revision 1, update exact +1, alleen verwachte velden, limieten en server-timestamp. Rules kunnen niet vaststellen of ciphertext werkelijk veilig versleuteld is; de client bepaalt dit. Firebase Admin SDK/console kan Security Rules omzeilen. Gebruik nooit serviceaccountcredentials in frontend of ZIP. Een andere Google-gebruiker kan bij geactiveerde provider mogelijk een Auth-account registreren, maar krijgt geen toegang tot het kluisdocument.

## Synchronisatie

1. Encrypt en schrijf eerst lokaal met IndexedDB-transactie; `generation` compare-and-set voorkomt dat een tabblad met verouderde gegevens stil overschrijft.
2. `dirty=true` betekent dat een volledige, versleutelde profielsnapshot wacht op upload. Laatste lokale wijziging wordt aangehouden; geen aparte historie van alle tussenwijzigingen.
3. Cloudread is server-based. Bij dirty en gelijke server-/basisrevisie schrijft een Firestore-transactie exact de volgende revisie. Bij clean en hogere cloudrevisie wordt de cloudversie eerst ontsleuteld en gevalideerd en pas dan lokaal gecommitteerd. Conflicterende revisies tonen een keuze. Een eerder gecommitteerde identieke envelope kan een verloren bevestiging herstellen.
4. Netwerkfouten laten de lokale snapshot staan; bij reconnect, unlock en handmatige sync wordt opnieuw geprobeerd. Conflicten worden nooit automatisch overschreven. Geen achtergrondservice die gebruikersgegevens uploadt als de app gesloten is. Firestore zelf gebruikt niet de persistente cache; IndexedDB vormt de versleutelde offline laag.

## Uitbreidbaarheid

`model.js` beheert de schema- en envelopvalidatie. `crypto.js` beheert crypto. `storage.js` beheert transacties. `cloud.js` is de enige Firebase-adapter. `main.js` is de UI/state en orkestratie. Bij latere modules: ontwerp schema 4 of hoger met expliciete migratie, recordgranulariteit per module en aparte limieten; één document is bedoeld voor dit kleine profiel, niet voor onbeperkte logs of journalentries. Behoud formaat 1 leesbaarheid voor oude back-ups, voeg nieuwe migratietests toe. `mandala.js` beheert de vaste 8×8-structuur, validatie en tellingen; `mandala-view.js` rendert de 9×9-weergave, domeinen en editors. De versleutelde envelop blijft format 1; fase 1- en fase 2-clients weigeren schema 3. Het huidige kluisdocument blijft één conflicteenheid.

## Referentiedocumentatie

- https://firebase.google.com/docs/auth/web/start
- https://firebase.google.com/docs/firestore/security/get-started
- https://firebase.google.com/docs/rules/unit-tests
- https://firebase.google.com/docs/emulator-suite/connect_firestore
- https://vite.dev/guide/build

## Fase 3 — doelmetadata en principes

`development.goals` is een sparse map met Mandala-ID's d1g1 t/m d8g8. Titel/beschrijving staan uitsluitend in `mandala`; status, prioriteit, doeldatum, situatie, motivatie, notities en eerdere snapshots in de map. Ongewijzigde bestaande doelen hebben standaard future/none. `development.principles` is een lijst van records met UUID, goalId, statement, favorite, archived, createdAt, history. Er is één doel per principe; een wijziging van de koppeling bewaart de oude ID. Elke opgeslagen wijziging bewaart de vorige versie met vervangingsdatum; eerste aanmaak heeft geen eerdere versie. Gearchiveerde doelen blijven in Mandala. Geen fysieke verwijdering vanuit de interface. `goals.js` is de model- en validatielaag, `goals-view.js` de UI. Schema 1/2 migreren via `validateProfile` zonder de originele envelop direct te herschrijven.

Encryptieformat 1 en Security Rules blijven gelijk. Alle metadata en geschiedenis zitten in dezelfde AES-GCM-envelop. De 700.000 base64-tekenlimiet wordt vóór encryptie gecontroleerd; overschrijding weigert de wijziging, er wordt niets automatisch verwijderd. De kluis blijft één synchronisatie/conflicteenheid. De volgende grotere modules vereisen een plan voor meerdere versleutelde records en veilige migratie vóór onbeperkte logs.


## Fase 5: prestaties

`achievements.js` valideert en muteert `profile.achievements = {milestones, bucket}`. IDs `m-UUID`, `b-UUID` en `r-UUID` blijven stabiel. Doel- en actiekoppelingen refereren bestaande IDs; er is geen dubbele opslag van de doel- of actietitel. Archief behoudt vorige status, datum en logs. Bij heropening wordt de vorige afrondingsdatum opgenomen in `history`. Een numerieke mijlpaal bewaart start, doel, richting, eenheid en afzonderlijke metingen met datum en notitie; de beste meting bepaalt de voortgang (begrensd tussen 0 en 100, naar beneden afgerond). Een voltooiingsdatum moet bij numerieke doelen een meting op of voor die datum hebben die het doel haalt. Er is geen impliciete koppeling tussen status van prestaties en doelen/acties. Status- en doelsnapshots worden opgeslagen bij wijzigingen; metingen kunnen expliciet gecorrigeerd of verwijderd worden, zonder afzonderlijke correctie-auditlog. `achievements-view.js` maakt de invoer, lijsten, grafiek, historie en koppelingen. Geen nieuwe externe dependencies.

De versleutelde envelope en Firestore-documentstructuur wijzigen niet. De oude clients weigeren schema 5. Opslag is nog steeds één document (700.000 base64-tekens). Herontwerp dit voordat langdurige dagboekopslag wordt gebruikt. 


## Fase 6 — reflecties en chunktransport (actuele architectuur)

Schema 6 voegt `reflections.entries` toe. Een entry bevat een stabiele UUID, type, genormaliseerde periode-start (ISO), titel, body, vier reflectievelden, drie dankbaarheidsvelden, scores, tags, concept/afgerond, archief, aanmaak- en wijzigingstijd. Domeinevaluaties verwijzen naar `d1..d8`; principe-evaluaties naar bestaande principe-ID's, inclusief gearchiveerde principes. Historische labels zijn snapshots. Dag/week/maand/jaar zijn uniek per type en periode, ook in archief. Dagboek en dankbaarheid kunnen meerdere entries per dag hebben. Weken beginnen maandag. Geen analyse of tekst wordt naar een externe AI-service gestuurd. Bewerkingen overschrijven de entry; archiveren is reversibel, niet permanent verwijderen.

### Encryptie en transport

De lokale IndexedDB-envelop blijft `format:1`, dezelfde AES-256-GCM, PBKDF2-SHA256 600.000 iteraties, salt, willekeurige IV en bestaande AAD `life-tracker:vault:1`. De volledige JSON wordt versleuteld voordat transport wordt opgesplitst. Back-up v2 bevat dezelfde envelop; v1 blijft importeerbaar. Maximale ciphertext 6.000.000 base64-tekens, backupbestand maximaal 6.050.000 tekens/bytes bij import. `vault-parts.js` beheert segmentering: maximaal 12 delen van 500.000 tekens, behalve het laatste. Het maximum blijft bewust onder de Firestore-limiet van 10 MiB per request; Firestore-documenten blijven elk onder 1 MiB. Zie https://firebase.google.com/docs/firestore/quotas en https://firebase.google.com/docs/firestore/manage-data/transactions.

Cloudpaden: `owners/{uid}/vault/main` is het oude format 1-document of nieuw format 2-manifest met `salt`, `iv`, `parts`, `revision`, `updatedAt`. `owners/{uid}/vault/part-0` t/m `part-11` bevatten alleen `index`, `revision`, `ciphertext`. `cloud.read` leest in één Firestore-transactie het manifest en de verwachte delen; de client controleert volgorde, revisie, aantal, deelgrootte en de uiteindelijke envelop. Ontbrekende of beschadigde delen blokkeren lezen; GCM verifieert de inhoud bij ontgrendelen. `cloud.push` controleert de oude revisie en schrijft manifest, delen en eventuele verwijdering van overtollige delen atomair. Er is geen voorafgaande destructieve migratie. Alle delen worden opnieuw geschreven bij een wijziging. De app kan dus meer lees-/schrijfoperaties en dataverkeer veroorzaken dan in fase 5. Er is nog geen recordgranulariteit of automatische archiefopslag.

Security Rules blijven exact één Google-eigenaar en scope toestaan. `getAfter` bindt mutaties van de delen aan een format 2-manifest met dezelfde nieuwe revisie en server-tijd. Delen mogen alleen bestaan binnen de toegestane vaste paden, index, lengte en velden. Het schrappen van overtollige delen is toegestaan binnen een verkleinende commit; direct verwijderen of losse deelwijzigingen niet. Downgrade van format 2 naar 1 wordt geweigerd. Oude format 1-gegevens kunnen nog gelezen worden. Rules bewijzen niet dat de eigenaar een complete of cryptografisch geldige kluis schrijft; de client controleert dat. Een eigenaar of Firebase-beheerder kan eigen data beschadigen. Maak regelmatige back-ups. De nieuwe rules zijn niet in deze omgeving via de emulator gevalideerd; het deployscript moet de rules-tests succesvol uitvoeren vóór publicatie.

Migratie: lezen valideert schema 1–5 en voegt lege reflecties toe. Bij volgende lokale save wordt schema 6 opgeslagen; bij succesvolle push wordt de cloud atomair format 2. Gebruik eerst fase 6 op alle apparaten. Conflicten worden nog steeds per gehele kluis afgehandeld. De eerdere sync-, wachtzin- en lokale CAS-beveiliging blijft behouden. Fase 6 heeft geen ongedaan-maakbare cloudmigratie naar een oudere client; herstel via een vooraf gemaakte back-up in een ondersteunde appversie.

## Fase 7 — cycli (schema 7)

`cycles.items` bevat stabiele UUID's, startdatum, intentie, focus- en item-ID's, status, archiefvlag, reviews per cyclusweek en eventuele finale evaluatie. `cycles.js` valideert en beheert overgangen; `cycles-view.js` rendert editors, geschiedenis en dashboard. Schema 1–6 krijgt bij lezen een lege cycliverzameling. `validateProfile` valideert gekoppelde bestaande modules vóór cycli. Historische meetmomenten bewaren de datumgrenzen, focusdoelnamen en tellingen; er is geen automatische reconstructie van oude links of voltooiingstijdstempels. De cyclusweek telt vanaf start, niet ISO-week. Kluisformaten, Firebase Security Rules en opslaglimiet blijven gelijk aan fase 6. Alle gegevens vallen onder dezelfde encryptie, lokale CAS en cloudrevisie.


## Fase 8 — Journey (schema 8)

`journey = {events, chapters, visions}`. Eigen gebeurtenissen en hoofdstukken hebben stabiele UUID's, archiefstatus en tijdstempels. Vision-transities hebben een UUID en voor/na-tekst, vastgelegd in de gemeenschappelijke save-functie; geen aanpassing aan het cryptografische envelopformaat. `journey.js` valideert en leidt tijdlijnregels af uit actuele modules en de bestaande achievement-historie; `journey-view.js` ontsnapt alle tekst en gebruikt bestaande bronacties. Tijdlijnregels worden niet opgeslagen. Jaaroverzichten zijn afgeleide tellingen. Archivering van bronprestaties verwijdert de prestatie niet uit de tijdlijn. Dagboekinhoud wordt niet standaard opgenomen; brondata blijft binnen de versleutelde kluis. Opslaglimiet en Security Rules ongewijzigd. Schema 7-kluizen krijgen bij decryptie een lege Journey-structuur. Bij opslaan wordt schema 8 versleuteld.

De zware emulatorcheck gebruikt een lokale REST-commit met unsigned emulator-only JWT en een negatieve identiteitstest, zonder verandering van productieregels. De overige negen tests blijven via de bestaande Firestore SDK lopen. De productieclient blijft ongewijzigd.

## Fase 9 — revisiecheck, lokale index en veiligheid

Schema 8, IndexedDB-store, AES-GCM, AAD, back-upformaten, owner UID en Firestore-regels blijven ongewijzigd. `cloud.read(knownRevision)` leest eerst een servermanifest; bij gelijke revisie levert het alleen een revisiemarkering op. `syncDecision` gebruikt dan uitsluitend deze revisie; bij een wijziging of expliciete conflictkeuze blijft de transactionele volledige read verplicht. Writes controleren de basisrevisie in de bestaande transactie. Geen partiële cloudwrites; maximaal 6 miljoen base64-tekens.

`navigation.js` is de centrale navigatiedefinitie. `search.js` indexeert uitsluitend gegevens die al in de ontgrendelde browserkluis beschikbaar zijn; zoektermen worden niet opgeslagen of gesynchroniseerd. De privé-index is opt-in. `sample.js` levert uitsluitend synthetische gegevens en de UI staat het laden alleen toe in demomodus.
