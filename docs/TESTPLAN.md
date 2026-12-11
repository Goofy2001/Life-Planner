# Beta.2 — extra acceptatiechecks

Automatisch: `npm test` (88/88 geslaagd), `npm run test:smoke` (1/1 geslaagd). JavaScript-syntax gecontroleerd voor aangepaste modules. Productiebuild kon niet starten zonder Vite; offline npm-installatie mislukte wegens ontbrekende cache. Chromium-navigatie naar localhost werd geblokkeerd door omgevingsbeleid. Firebase-regeltests niet opnieuw uitgevoerd; regels ongewijzigd.

Handmatig na installatie op desktop en smartphone: maak een versleutelde back-up; open Vandaag en vink een simpele gewoonte aan/uit; voeg een check-in met notitie toe en controleer dat die niet via een snelle klik verdwijnt; registreer meetwaarden en controleer de deelstatus; wissel Dag/Week/Beheer; ga naar een eerdere week, registreer en open historie; controleer dat toekomstige dagen niet afvinkbaar zijn; zoek en verberg voltooide gewoontes; pauzeer een gewoonte via bewerken en controleer Beheer; controleer gekoppelde doelen en acties; sluit/heropen de app en controleer check-ins, sync en back-up. Test op ten minste 20 gewoontes. De weekmatrix is horizontaal scrollbaar op een smal scherm.

# Testplan en release-status

## Uitgevoerd in de ontwikkelomgeving

- `npm test`: 56 tests geslaagd; 0 mislukt.
- `npm run test:smoke`: 1 test geslaagd; demo-server levert alle precache-assets en weigert privébestanden.
- `node --check`: alle JS/MJS-bestanden syntactisch geldig.
- Chromium/Playwright: poging gedaan, geblokkeerd door browserbeleid (`ERR_BLOCKED_BY_ADMINISTRATOR` op loopback). Ook in fase 2, fase 3, fase 4, fase 5 en fase 6 is de browsernavigatie naar localhost geblokkeerd. Geen visuele of volledige browseracceptatie geclaimd.
- `npm install` / `npm run build` / `npm run test:rules`: niet uitgevoerd in fase 6; de dependencies zijn niet geïnstalleerd (registry niet bereikbaar in eerdere fasen). Geen toegang tot het Firebase-productieproject van de gebruiker. Geen lockfile aanwezig.

## Handmatige acceptatie vóór productiegebruik

| ID | Test | Verwacht |
|---|---|---|
| A01 | Demo starten zonder npm install, create/lock/unlock | Profiel blijft bewaard; juiste wachtzin vereist |
| A02 | Verkeerde wachtzin, herladen | Geen profiel zichtbaar; foutmelding |
| A03 | Naam, datum, visie, bio opslaan | Direct lokaal bewaard; dd-mm-jjjj |
| A04 | Profiel bewerken en navigeren zonder save | Waarschuwing vóór verwerpen |
| A05 | 390px smartphone + 1366px desktop | Geen horizontale overflow; navigatie bruikbaar |
| A06 | Profielfoto toevoegen, kluis heropenen | Lokaal zichtbaar; niet in cloud/back-up |
| A07 | PWA installeren, service worker ready, offline herladen | App en eerder aangemaakte kluis werken offline |
| A08 | Profielback-up maken; wijzigen; herstellen | Oude gegevens terug; verkeerd wachtwoord faalt |
| A09 | Inspecteer IndexedDB in DevTools | Geen plaintext profiel, foto of kluiswachtzin |
| A10 | Owner Google-login, daarna ander Google-account | Owner toegelaten; ander geweigerd; geen DB-toegang |
| A11 | Twee apparaten, zelfde wachtzin, één online wijziging | Tweede apparaat haalt wijziging op na sync |
| A12 | Cloud offline wijzigen, later reconnect | Eerst dirty/local; later serverrevisie +1 |
| A13 | Twee apparaten offline wijzigen vanaf dezelfde revisie | Conflict; lokale back-up mogelijk; bewuste keuze |
| A14 | Twee tabbladen, gelijktijdige lokale wijzigingen | CAS-fout in verouderde tab; vergrendel/heropen |
| A15 | Verkeerde cloudwachtzin op nieuw apparaat | Geen ontsleuteling of overschrijving |
| A16 | Deploy nieuwe build met gewijzigde versie | Updatebanner; na update data intact |
| A17 | Broncode-updater in kopie met test-.env | Configuratie en opslagorigin behouden; bronback-up |
| A18 | `npm run test:rules` | Alle zes Rules-tests geslaagd |
| A19 | Offline heropening cloud met geldige opgeslagen authsessie | Kluis kan lokaal worden geopend; geen serverclaim |

Herhaal A07/A12/A16 op echte Android/iOS-apparaten. Voer A10–A15 eerst uit in een afzonderlijk testproject voordat je persoonlijke data gebruikt. Voor browserbeleid: voer de checklist op je eigen computer uit; er is geen bewezen grafische browseracceptatie in deze release.

## Fase 2 aanvullende acceptatie

| ID | Test | Verwacht |
|---|---|---|
| M01 | Update bestaande fase 1-kluis met naam, visie, bio | Ongewijzigd profiel, lege Mandala |
| M02 | Open Mandala op desktop | 81 aanklikbare vakken, 8 dubbele domeinverwijzingen |
| M03 | Bewerk een domein, open beide bijbehorende vakken | Beide tonen dezelfde titel |
| M04 | Wijzig visie in profiel en Mandala | Dezelfde tekst in beide schermen |
| M05 | Voeg subdoelen toe, leeg een titel | Correcte tellers, vaste ID's, andere data blijven |
| M06 | Verlaat onopgeslagen editor | Waarschuwing vóór verwerpen |
| M07 | Open op smartphone (390 px) | Domeinoverzicht, vier nav-items, raster alleen intern scrollbaar |
| M08 | Offline bewerken, sluiten, heropenen, verbinden | Lokaal bewaard, na sync zichtbaar op tweede apparaat |
| M09 | Exporteer fase 2-back-up en herstel in demo | Alle 72 domein-/doelrecords en profiel behouden |
| M10 | Herstel fase 1-back-up in testdemo | Profiel behouden, Mandala leeg |
| M11 | Update met bestaande project-ID zonder life-tracker-prefix | Configure genereert dezelfde project-ID en eigenaarregels |

De migratie uit een authentieke schema-1 AES-GCM-envelop, rastertopologie, veldvalidatie, maximale opslaggrootte en HTML-escaping zijn geautomatiseerd getest. De browser- en cloudacceptatie hierboven blijft uit te voeren.

## Fase 3 — teststatus en acceptatie

Uitgevoerd: 22 unit-/integratietests en 1 HTTP-smoketest geslaagd (Node 22.16). Inclusief echte schema-2 AES-GCM-envelop, gekoppelde Mandala-edits, zes statussen, filters, datumvalidatie, archief/heropenen, favorieten, vorige versies, 64 doelen + 512 korte principes, opslaglimiet, HTML-escaping en back-up roundtrip. Firebase-emulator en Vite-productiebuild niet uitgevoerd; dependencies niet geïnstalleerd. Geen live Firebase-project aangeraakt.

| Test | Handeling | Verwacht |
|---|---|---|
| D01 | Update vanuit fase 2; ontgrendel bestaande kluis | Profiel, visie en alle ingevulde Mandala-vakken behouden |
| D02 | Open Mandala-subdoel > Doeldetails & principes | Zelfde titel en beschrijving; nieuwe velden beschikbaar |
| D03 | Wijzig doel, status, prioriteit, doeldatum, situatie, motivatie, notities | Bewaard; vorige versie zichtbaar; Mandala-titel identiek |
| D04 | Zoek en filter; voeg doel toe via lege plaats | Juiste lijst, dezelfde vaste ID |
| D05 | Archiveer en heropen doel | Archief blijft zichtbaar; gekoppelde principes behouden; heropenen toekomstig |
| D06 | Maak principe, wijzig tekst/koppeling, favoriet, archiveer/heropen | Alle wijzigingen en vorige versies zichtbaar |
| D07 | Zoek/filter principes; dashboard | Correcte filters, actueel principe van de dag |
| D08 | Bewerk een formulier en navigeer weg | Vraag om wijzigingen te verwerpen; annuleren bewaart formulier |
| D09 | Heropen PWA offline, wijzig doel; reconnect | Lokale wijziging bewaard, sync/conflict volgens bestaande architectuur |
| D10 | Exporteer en herstel fase 3-back-up in demo | Alle doelmetadata, principes en historie behouden |
| D11 | Smartphone 320–650 px, toetsenbord en menu | Zes navigatie-items; formulieren bruikbaar; Mandala horizontaal scrollbaar |
| D12 | Maak een volle kluis; wijzig een doel | Duidelijke opslaglimietfout en bestaande gegevens ongewijzigd |

Browser-/cloudacceptatie nog door gebruiker uit te voeren.

## Fase 4 — handmatige acceptatie

| ID | Test | Verwacht |
|---|---|---|
| E01 | Werk fase 3 bij met back-up; open dezelfde kluis | Profiel, Mandala, doelen en principes aanwezig; nieuwe tabs beschikbaar |
| E02 | Maak dagelijkse, vaste weekdag-, weekquota-, maandquota-, interval- en vrije gewoonte | Correcte kalenderstatus en voortgang |
| E03 | Maak kwantitatieve gewoonte; registreer onder en boven doel; corrigeer eerdere datum | Gedeeltelijk/gedaan; vorige hoeveelheid kan worden aangepast |
| E04 | Wijzig frequentie vanaf morgen; pauzeer later; heropen | Voorgaande schema's blijven zichtbaar; geen check-in tijdens pauze |
| E05 | Maak actie met 2 doelen, deadline, uitvoerdatum en 3 subtaken | Correcte tab, filters, koppelingen; afvinken van subtaken blijft bewaard |
| E06 | Rond af, archiveer en heropen | Afrondingsdatum en status bewaard; afgerond terug uit archief |
| E07 | Open doeldetails; maak gekoppelde actie/gewoonte | Doel is vooraf geselecteerd; items zijn zichtbaar na bewaren |
| E08 | Schakel offline, maak check-in en actie; herlaad/ontgrendel; ga online | Lokale data behouden; synchronisatie of expliciet conflict |
| E09 | Exporteer en herstel fase 4-back-up in aparte demo | Gewoontes, acties en gekoppelde doelen intact |
| E10 | Smartphone 390px, desktop 1366px; open filters en historie | Acht navigatie-items bruikbaar, geen bedekte formulierknoppen |

Niet uitgevoerd in deze omgeving: interactieve browseracceptatie, echte Firebase-deploy, emulatorrules en Vite-build.


## Fase 5 — handmatige acceptatie

| ID | Test | Verwacht |
|---|---|---|
| M01 | Herstel een fase 4-back-up in de demo | Profiel, Mandala, doelen, principes, acties en check-ins intact, nieuwe lijsten leeg |
| M02 | Maak binaire mijlpaal en bereik deze met datum | Status Bereikt, 100%, datum zichtbaar |
| M03 | Meetbaar doel 100 → 200 W, log 175 en 150 | Beste 175, laatste 150, 75%, grafiek met twee metingen |
| M04 | Lagere tijdswaarde 1200 → 1000 s, log 1100 | 50%, afronden geweigerd totdat kwalificerende waarde is geregistreerd |
| M05 | Corrigeer/verwijder meting op open mijlpaal | Voortgang herberekend; bevestiging bij verwijderen |
| M06 | Archiveer bereikt item en herstel | Vorige status, afrondingsdatum en metingen bewaard |
| M07 | Heropen als Actief en wijzig doelwaarde | Eerdere status/doelwaarde/afrondingsdatum zichtbaar in historie |
| M08 | Maak bucketlistitem, categorie, locatie, herinnering, markeer Beleefd | Herinnering en datum blijven na archiveren/herstellen |
| M09 | Koppel meerdere doelen en acties; navigeer vanuit beide richtingen | Correcte detailpagina's en koppelingen zichtbaar |
| M10 | Filter en zoek; open op smartphone | Twee rijen navigatie, formulieren zonder horizontale overflow |
| M11 | Exporteer, herstel, vergrendel, open offline | Nieuwe modules intact en versleuteld |
| M12 | Twee apparaten met dezelfde Firebase-kluis, wijzig een mijlpaal | Correcte synchronisatie; bij concurrente wijziging conflictkeuze |

Geautomatiseerd: 45 unit/integratietests en 1 HTTP-smoketest geslaagd. Browsernavigatie naar 127.0.0.1 geblokkeerd door omgevingsbeleid, dus M01–M12 nog niet als end-to-end browseracceptatie uitgevoerd. Geen productie-Firebase benaderd.


## Fase 6 — handmatige acceptatie

| ID | Test | Verwacht |
|---|---|---|
| F601 | Maak fase 5-back-up en synchroniseer; update demo naar fase 6 | Bestaand profiel, doelen, acties, gewoontes, prestaties en principes blijven intact; nieuwe secties leeg |
| F602 | Nieuwe dagelijkse reflectie met vrije tekst, dankbaarheid en scores; opslaan als concept | Detail verschijnt; bij heropenen staan de velden klaar |
| F603 | Maak wekelijkse reflectie voor eerdere periode; probeer dubbel voor zelfde week | Datum wordt maandag; duplicaat geweigerd, ook in archief |
| F604 | Dagboek en dankbaarheidsdagboek meerdere keren op dezelfde dag | Meerdere vermeldingen, zoek/filter werkt; archief/heropenen behoudt tekst |
| F605 | Domein en principe evalueren, vervolgens naam wijzigen | Historische label in detail blijft gelijk; inzichten tonen scores |
| F606 | Mobiel (390px breed), lange tekst en 12 navigatieitems | Geen horizontale scroll in dagboek, bedienbare knoppen, veilige weergave van HTML-tekst |
| F607 | Sluit kluis met onopgeslagen tekst | Bevestiging voor verwerpen; opgeslagen concept blijft behouden |
| F608 | Import oude back-up v1 en export v2, herstel in afzonderlijke demo | Zelfde bestaande data en nieuwe reflecties, verkeerde wachtzin geweigerd |
| F609 | In een afzonderlijk Firebase-testproject fase 5 legacy cloud, vervolgens fase 6 deploy en opslaan | Main format 2, delen met gelijke revisie; tweede apparaat leest nieuwe en oude gegevens |
| F610 | Simuleer offline wijziging, concurrente revisie en herverbinding | Lokale opslag behouden, conflict expliciet kiezen, geen stille merge |
| F611 | Grote testkluis >700.000 base64-tekens, na migratie verkleinen door gecontroleerd herstel | Meerdere delen; overtollige delen verdwijnen atomair; gegevens correct leesbaar |
| F612 | `npm run test:rules` inclusief 7 volle delen; 12 delen opt-in | Eigenaar kan atomair migreren, onbevoegde accounts en losse schrijfacties/downgrade geweigerd |
| F613 | PWA-update installeren en offline heropenen | Nieuwe secties beschikbaar; opgeslagen dagboek leesbaar na ontgrendeling |

Deze handmatige tests zijn niet uitgevoerd tegen het productieproject. De 56 unit-/integratietests en 1 HTTP-smoketest zijn wel uitgevoerd en geslaagd. Er zijn 10 aparte rules-tests, niet uitgevoerd hier. Chromium was ook voor deze release geblokkeerd op localhost. Geen externe security-audit.

## Fase 7 — aanvullende acceptatie

1. Voer `npm test` en `npm run test:smoke` uit. De nieuwe tests dekken 90-dagengrenzen, maximale focus, geldige links, statusovergangen, snapshots, weergave/escaping, aandachtspunten en echte AES-migratie uit schema 6.
2. Start `npm run demo`; maak een demo-kluis aan. Vul in Mandala een subdoel in; maak een gewoonte, actie en mijlpaal aan. Maak een cyclus met startdatum vandaag en koppel alle vier. Activeer. Controleer dag 1/90 en dertien vensters.
3. Vink een gewoonte af, voltooi de actie en bereik de mijlpaal. Controleer de actuele tellingen en maak week 1-evaluatie. Wijzig daarna de gekoppelde items. De bewaarde momentopname blijft gelijk; live cijfers veranderen.
4. Bewerk en bewaar tekst en score van de weekevaluatie. Stop de cyclus, controleer de eindevaluatie, archiveer en herstel. Maak een tweede cyclus. Controleer navigatie en formulieren op 360px en desktop, en offline heropening.
5. Exporteer een fase 6-back-up en herstel in een afzonderlijke demo of testproject. Controleer oude gegevens, maak cyclus, exporteer en herstel opnieuw. Test daarna op twee apparaten met een apart Firebase-testproject.
6. Voer `npm run test:rules` en `npm run build` uit na installatie van dependencies. Cloudregels zijn ongewijzigd t.o.v. fase 6. Test ook conflictafhandeling.

Uitvoering release: 66/66 Node-tests en 1/1 HTTP-smoketest geslaagd. Browsernavigatie naar localhost geblokkeerd (ERR_BLOCKED_BY_ADMINISTRATOR); Vite en Firebase CLI ontbreken, dus productiebuild/emulatortests niet uitgevoerd.


## Fase 8 — aanvullende acceptatie

Geautomatiseerd: 76 unit- en integratietests en 1 HTTP-smoketest. De tien Rules-tests, productiebuild en grafische acceptatie moeten lokaal worden uitgevoerd.

1. Maak een versleutelde back-up met fase 5/6/7 en test import in de afzonderlijke fase 8-demo. Controleer Mandala, doelen, principes, acties, gewoontes, mijlpalen, Bucket List, reflecties en cycli.
2. Maak twee gebeurtenissen en twee deels overlappende hoofdstukken aan. Koppel een gebeurtenis, wijzig datum/titel, archiveer/heropen. Controleer filter, hoofdstukselectie, jaaroverzicht en doelkoppelingen. Controleer paginering met meer dan 30 items.
3. Rond een mijlpaal en bucketlistitem af, heropen of archiveer ze. Controleer tijdlijn, datumontdubbeling en de bronknoppen. Sluit een cyclus af en maak een voltooide reflectie, dagboek en dankbaarheidsvermelding. Controleer opt-in voor privé-inhoud en dat concepten niet verschijnen.
4. Bewerk centrale visie via profiel en via Mandala. Controleer voor/na-tekst en dat een ongewijzigde save geen historisch item maakt. Test met HTML-achtige tekst. Exporteer en herstel versleutelde back-up.
5. Test mobiel, offline (PWA vooraf laden), herstart en ontgrendeling. Controleer op horizontale overflow en nav scroll.
6. Voer `npm run test:rules` uit. De laatste test gebruikt REST en controleert 403 voor een indringer en acceptatie van zeven volle delen in één commit (twaalf opt-in). Bij timeout of weigering niet deployen; inspecteer emulatorlog en versies. Controleer daarna `npm run build` en `npm run deploy` op eigen Firebase-project. Controleer sync op tweede bijgewerkt apparaat.

## Fase 9 — beta.1 acceptatie

Geautomatiseerd uitgevoerd: 86 unit-/integratietests + 1 HTTP-smoketest; geen mislukte tests. De tien emulator-tests en Vite-build moeten lokaal worden uitgevoerd. Chromium kon niet naar de lokale demo navigeren (ERR_BLOCKED_BY_ADMINISTRATOR). De testresultaten dekken de model- en HTML-renderfuncties, niet de echte browserinteractie.

1. Start `npm run demo`; open `http://127.0.0.1:4180` en ontgrendel een lokale demokluis. Laad voorbeeldgegevens via Instellingen; controleer dat de echte cloudkluis niet betrokken is.
2. Test in responsive DevTools 320×568, 375×667, 390×844, 430×932 en desktop 1440×900. De onderbalk heeft precies vijf knoppen, één rij, geen afgekapt label en geen overlappende pagina-inhoud. Test ook landschapsmodus en de iOS veilige schermrand.
3. Open iedere module via Meer en desktopzijbalk; bij terugkeer toont Vandaag het dagoverzicht. Actieve tab en desktopmodule moeten kloppen. Check toetsenbordnavigatie (Tab, Enter, Ctrl/Cmd+K).
4. Open een nieuwe actie, dagelijkse reflectie en dagboek vanuit Vandaag. Een bestaande dagelijkse reflectie wordt geopend, niet gedupliceerd. Vink een eenvoudige gewoonte af zonder formulier; een kwantitatieve gewoonte blijft invoer vragen. Een bestaande check-in wordt niet overschreven.
5. Wijzig habitfrequentie en meetwijze; alleen toepasselijke velden zichtbaar en valide. Wissel eenmalige/meetbare mijlpaal. Typ datum 10122026 en controleer 10-12-2026; ongeldige datum moet geweigerd worden.
6. Zoek bijvoorbeeld `financien`, `week planning`, `wandelen`. Klik resultaten uit alle modules; controleer juiste detailroute. Privéfragmenten mogen alleen verschijnen na inschakelen dagboek/reflecties. Archief apart aanvinken. Vergrendel: de zoekindex en resultaten zijn weg.
7. Exporteer een echte testback-up. Verifieer dat foutieve wachtzin of beschadiging niets overschrijft. Herstel de demo; controleer de veiligheidsdownload en behoud van de back-uphistorie. Test geweigerde persistente browseropslag.
8. Test offline heropening en check-in; zet netwerk terug aan. Test twee apparaten: ongewijzigde revisie, gewijzigde cloudversie, lokale dirty versie, simultane wijziging en conflict. Controleer expliciete conflictkeuze en dat een mislukte sync niet als gesynchroniseerd verschijnt.
9. Test PWA-update met een open formulier in een tweede tab; het concept mag niet automatisch verdwijnen. Sla op en herlaad daarna.
10. `npm run test:rules`, `npm run build`, `npm run deploy`. Standaard 7-delen-test; optioneel `LIFE_FULL_VAULT_TEST=1 npm run test:rules` als de emulator grote commits ondersteunt. Bij mislukking niet deployen.

Bekende limiet: 6 miljoen base64-tekens, atomaire writes van de gehele kluis. Alleen de 3,5 MB-emulatortest wordt standaard verlangd; volledige 6 MB-cloudvalidatie blijft open.
