# 3.0.0-beta.1 · 30-12-2026

- Vandaag bundelt je dagprioriteit, eerstvolgende tijdblok, open acties, dagelijkse gewoontes en toegang tot je dagboek.
- Planner heeft een eigen dagplanning en inbox. Vanuit Gewoontes kun je rechtstreeks een dagroutine starten.
- Doelen toont je actieve 90-dagencyclus. Dagboek biedt directe toegang tot dankbaarheid, dagreflectie en jaaroverzicht.
- Open een module via een bladwijzer of het snelmenu van de PWA waar beschikbaar. De snelkoppelingen werken ook offline na de eerste volledige laadbeurt.
- De gedeelde kluis blijft op schema 10. De update vereist geen nieuwe afhankelijkheden of databasewijzigingen.

# 2.0.0-beta.1 · 20-12-2026

- De dagplanning toont tijdsblokken, vrije momenten, een dagprioriteit en het totale tijdsbudget. De duur na afronden kan je corrigeren.
- Sleep acties om ze te verplaatsen of om te wisselen. Via het formulier kan je ook zonder slepen een datum en tijd kiezen.
- Planning bevat een weekbord met inbox, een maandkalender, kwartaal- en jaaroverzichten en een koppeling met weekreflecties.
- Vijf hoofdrubrieken en een profielmenu geven toegang tot de bestaande modules.
- De kluis leest eerdere schema’s en schrijft schema 10. Synchroniseer en maak een back-up vóór de update. Werk alle apparaten bij voordat je gegevens wijzigt.

# 1.9.0-beta.1 · 19-12-2026

- De dagplanning combineert open gewoontes, acties en periodedoelen. Via de weekstrook kun je terugblikken en vooruitplannen.
- Een tik registreert een eenvoudige gewoonte. Hoeveelheden en eerdere notities blijven beschermd. Een nieuwe registratie of afgeronde actie kun je meteen ongedaan maken.
- Acties verplaatsen behoudt de deadline en subtaken. De lijst met actieve doelen zonder volgende stap laat je direct een actie inplannen.
- De mobiele navigatie houdt secundaire lijsten beschikbaar onder Meer. Zoeken in gewoontes vindt ook routines.
- De geïnstalleerde app controleert bij terugkeer op updates. De beveiligingsregels, kluisindeling en gegevens van schema 9 blijven behouden.
- Gebruik `git pull --ff-only` en `npm run deploy` in de bestaande projectmap.

# 1.8.0-beta.12

## Routines en voortgang · beta.5 tot en met beta.12

Maak vóór de update een versleutelde back-up en synchroniseer openstaande wijzigingen. Werk alle apparaten bij voordat je weer gegevens invoert. De eerste opslag in deze versie schrijft schema 9. Oudere versies kunnen die kluis niet openen.

- **Vandaag** toont het huidige dagdeel, favorieten, de resterende tijd, maximaal drie acties en eventuele achterstand op periodedoelen. Via Tijd instellen geef je een dagelijks budget in minuten op. De inschatting gebruikt ingestelde minuten voor open vaste taken en periodedoelen die aandacht vragen. Drukke dag toont alleen essentiële gewoontes op Vandaag en in focus, tot je de optie uitzet of de dag wisselt.
- **Routines** maak je door bij gewoontes dezelfde routinenaam in te vullen. Kies de routine op Vandaag. Doorloop de stappen of bevestig de resterende eenvoudige stappen samen. Registraties met een hoeveelheid of een bestaande notitie blijven altijd afzonderlijk. De dagdelen wisselen om 12 en 18 uur bij het opnieuw tonen van het scherm.
- **Beheer** heeft een snelle editor, uitgebreide gegevens, sortering en groepsbewerkingen. Kies Eigen volgorde en versleep de handgreep of gebruik het menu. Selecteer zichtbare rijen en kies Meer bewerkingen om de routine, frequentie of hervatdatum te wijzigen. Een frequentiewijziging vervangt rustdagen. Pas geplande wijzigingen en speciale meetwijzen apart aan. De browser onthoudt filters en weergavekeuzes per modus, zonder zoektekst of routinenamen.
- **Meten** omvat geslaagde dagen, een dagelijkse minimumhoeveelheid, een periodetotaal en een minimum per sessie. Kies + Sessie om een meting toe te voegen. Twee keer 20 minuten voldoet aan een dagminimum van 30 minuten, maar levert geen afzonderlijke sessie van 30 minuten op. Week-, maand- en kwartaaldoelen houden rekening met vaste rustdagen. De melding over haalbaarheid gaat uit van de resterende geplande dagen.
- **Statistieken** vergelijkt 7, 30, 90 en 365 dagen met de vorige periode. Het percentage telt geplande dagen en afgesloten doelperiodes. Dagen zonder verplichting tellen niet mee. De langste reeks gebruikt de laatste 730 dagen. De tijdsbesteding is een schatting met de huidige tijd per sessie.
- **Mandala** toont activiteit via geslaagde registraties, afgeronde acties, mijlpalen en gekoppelde reflecties. Groen betekent activiteit in de laatste 30 dagen. Oranje betekent oudere activiteit en grijs geen registratie. Koppel doelen in het reflectieformulier. Open een subdoel om de samenhang met routines, acties, principes en de actieve cyclus te bekijken.

# 1.8.0-beta.4 — Gewoontes per periode

- Dag, Week, Maand en Kwartaal tonen elk hun eigen gewoontes. Dag bevat ook vaste weekdagen, intervallen en vrijblijvende gewoontes. Matrix behoudt het complete weekraster.
- Kies een datum om een check-in te doen. De voortgang telt geslaagde dagen per kalenderweek (maandag–zondag), kalendermaand of kalenderkwartaal. Elke dag telt maximaal één keer. Een korter schema begrenst het doel tot het aantal beschikbare dagen.
- Beheer groepeert alfabetisch per status. Filter op periode, status en levensdomein. Selecteer één of meer zichtbare gewoontes om te pauzeren, hervatten of archiveren. De wijziging gaat vandaag in, of morgen als er vandaag al een registratie is. Bewerk toekomstige schema’s afzonderlijk.
- Bestaande gegevens blijven bruikbaar. Werk de app op alle apparaten bij vóór je het eerste kwartaaldoel opslaat. Oudere versies herkennen deze frequentie niet.

# Fase 9 — 1.8.0-beta.3

- Vandaag toont maximaal vijf open gewoontes. Een check-in verplaatst de gewoonte naar **Gedaan**, waar je ze weer kunt openen.
- In **Gewoontes → Dag** staan vaste taken en gedeeltelijke registraties bovenaan. Week- en maanddoelen, vrijblijvende gewoontes, behaalde periodedoelen en eerdere registraties krijgen eigen uitklapbare groepen.
- Filter in Dag, Week en Beheer op levensdomein of zoek op gewoonte, doelnummer of doelnaam. Een gewoonte met meerdere domeinen verschijnt bij elk passend filter en slechts één keer in het totaaloverzicht.
- Het gegevensmodel en de synchronisatie blijven ongewijzigd.

- 90-dagencyclus aanmaken en bewerken in drie stappen (Basis, Focus, Plan), met live einddatum, relevante optionele koppelingen en compact eindoverzicht.
- Gekoppelde doelen kiezen via levensdomein → subdoel in alle aanmaak- en bewerkformulieren en doelfilters. Selecties uit verschillende domeinen blijven zichtbaar en bewaard.
- De acht Mandala-kleuren keren terug bij gekoppelde gewoontes, acties, doelen, principes, mijlpalen, bucketlist, cycli en Life Journey. Meerdere domeinen krijgen een gedeeld accent; ongekoppelde items blijven neutraal.
- Reflecties bevatten enkel vier tekstvragen. Dagboek en dankbaarheid hebben eigen eenvoudige formulieren. Oude scores en aanvullende gegevens blijven bewaard en zichtbaar via de historiek.
- Compacte records voor mijlpalen, bucketlist, dagboek, reflecties en cycli.
- Optionele velden, filters en secundaire navigatie op aanvraag; bestaande formulieren en opslag blijven behouden.
- Gewoontes tonen standaard openstaande registraties. Dagelijkse acties en schrijven krijgen voorrang.
- Nieuwe reflecties en dagboeknotities worden standaard als afgerond opgeslagen; concept blijft beschikbaar.
- Geen wijziging aan het kluisschema, beveiliging of Firebase-configuratie.

# Fase 9 — 1.8.0-beta.2

- Compacte daglijst, interactieve weekmatrix, aparte beheerweergave en zoekveld voor gewoontes.
- Eén-klik registratie/ongedaan maken voor eenvoudige check-ins zonder notitie; geen automatische overschrijving van bestaande notities of meetwaarden.
- Vandaag-dashboard met directe check-ins en acties; compacte doelen en principes. Algemene kleinere panelen en mobiele aanraakzones.
- Schema 8, encryptie, Firebase-regels en gegevens behouden. Geen cloudmigratie vanuit beta.1.
- 88 unit-/integratietests en 1 HTTP-smoketest geslaagd. Chromium localhost geblokkeerd door omgevingsbeleid; Vite-build en Firebase-regeltests niet geverifieerd (npm-dependencies niet lokaal beschikbaar).

# Fase 9 — 1.8.0-beta.1

- Vijf vaste mobiele tabs en gegroepeerd Meer-menu; alle 14 modules bereikbaar. Gegroepeerde scrollbare desktopnavigatie.
- Dagoverzicht met snelkoppelingen, één-tik-check-in, contextafhankelijke invoervelden, automatische Belgische datuminvoer.
- Globale lokale zoekfunctie met privacy-/archieffilters, veilige HTML-weergave en Ctrl/Cmd+K.
- Revisiecheck voor cloudreads, behoud van atomaire writes en ongewijzigde Security Rules. Back-up vóór vervangend herstel en conflictkeuze, persistente opslag aanvragen en minder agressieve PWA-reload.
- Fictieve testdatabase in demomodus en als versleutelde voorbeeldback-up; geen automatische cloudimport.
- Firebase-hotfix: standaard 7 volle delen / 3,5 MB, 12-delen-test opt-in, 13-delen-manifest geweigerd. Geen securitytest overgeslagen.
- Schema 8 blijft compatibel, geen extra cloudmigratie vanuit fase 8.
- 86 unit-/integratietests en 1 HTTP-smoketest geslaagd. Browseracceptatie geblokkeerd door ERR_BLOCKED_BY_ADMINISTRATOR; productiebuild en Firebase-emulatortests niet gevalideerd wegens ontbrekende npm-dependencies. Volledige cloudcommit van 6 MB nog niet end-to-end bevestigd.

# Fase 8 — 1.7.0-alpha.1

- Life Journey: eigen gebeurtenissen, levenshoofdstukken, tijdlijn, filters, jaaroverzicht en bronkoppelingen naar prestaties, cycli en reflecties. Optionele privévermeldingen.
- Levensvisiegeschiedenis vanaf fase 8 en recent Journey-overzicht op dashboard.
- Schema 8, migratie van schema 1–7, behoud van cloudregels, encryptie en capaciteit.
- Firebase-emulatortest voor maximale kluis omgezet naar lokale REST-commit, negatieve toegangscontrole en tijdslimieten; geen beveiligingstest overgeslagen.
- 76 unit-/integratietests en 1 HTTP-smoketest geslaagd. Browseracceptatie geblokkeerd door omgevingsbeleid, build en Firebase-emulatortests niet uitgevoerd wegens ontbrekende dependencies.

# Fase 7 — 1.6.0-alpha.1

- 90-dagencycli met focusdoelen, expliciete koppelingen en één actieve cyclus.
- Dertien wekelijkse evaluaties, gedateerde momentopnamen, eindevaluatie, stopzetten en archief.
- Dashboard met tijdsverloop, geregistreerde voortgang en datumgebonden aandachtspunten.
- Kluis schema 7, migratie vanaf schema 1–6, ongewijzigde cloudregels en encryptie.
- 66 unit-/integratietests en 1 HTTP-smoketest geslaagd. Browseracceptatie, Vite-build en Firebase-emulator niet als geslaagd claimen; zie testplan.

---

# Changelog — fase 6 alpha.1 (1.5.0-alpha.1)

- Reflecties per dag/week/maand/jaar, uniek per periode; concept en afgerond; terugdateren.
- Persoonlijk dagboek en dankbaarheidsdagboek, tekst, tags, stemming, energie, archief, zoek-/datumfilters, paginering.
- Domein- en principe-evaluaties met historische labels; inzichten en dashboard.
- Schema 6 en back-up v2, import van v1 en migratie van schema 1–5.
- Opslagplafond verhoogd van 700.000 naar 6.000.000 base64-tekens; cloudtransport via één atomair format 2-manifest plus maximaal 12 delen; oude format 1-clouddocumenten leesbaar. Eigenaarregels en regels tegen downgrade/losse deelwijzigingen uitgebreid.
- 56 unit-/integratietests en 1 HTTP-smoketest geslaagd. 10 emulatortests meegeleverd, niet lokaal uitgevoerd; Vite-build en grafische acceptatie niet geverifieerd. Geen onbeperkte recordopslag, geen versiehistorie van elke tekstbewerking, geen bijlagen/notificaties.

---

# 1.4.0-alpha.1 — Fase 5

- Nieuwe modules Mijlpalen en Bucket List: meetbare en binaire prestaties, hogere/lagere targets, beste en laatste waarde, grafiek, meethistorie, statussen, prioriteit, streef- en afrondingsdatums.
- Bucketlist met categorie, locatie en persoonlijke herinnering, archief, filters.
- Doel- en actiekoppelingen in beide richtingen, dashboard met komende en recente prestaties.
- Status- en doelhistorie; schema 5-migratie van fase 1–4; ongewijzigd versleuteld back-upformaat en Firebase-regels.
- 45 unit-/integratietests en 1 HTTP-smoketest geslaagd. Browseracceptatie, productiebuild en Firebase-regeltests nog niet uitgevoerd. De bestaande harde opslaglimiet blijft gelden.

# Changelog

## 1.3.0-alpha.1 — 10-12-2026 (fase 4)

- Gewoontes met zes frequentietypes, kwantitatieve doelen, dagelijkse check-ins, correcties, pauze/archief, schemahistorie en periodevoortgang.
- Actiebeheer met inbox, datumgroepen, wachten, afronden, archief, prioriteiten, deadlines, subtaken en meerdere doelkoppelingen.
- Dashboard voor vandaag en integratie in doeldetails. Mobiele navigatie in twee rijen.
- Kluis schema 4 migreert schema 1–3; geen wijzigingen aan Firebase-project, Rules of opslagpad.
- 34 unit-/integratietests en 1 HTTP-smoketest geslaagd. Browseracceptatie geblokkeerd; Vite-build en Firebase-emulatortests niet uitgevoerd.

## 1.2.0-alpha.1 — 10-12-2026 (fase 3)

- Doelbeheer vanuit de 64 vaste Mandala-plaatsen: status, prioriteit, deadline, situatie, motivatie en notities.
- Zoeken, filters, archief/heropenen en historische versies; gedeelde titel/beschrijving.
- Persoonlijke principes per doel, favorieten, archief, zoekfilters en principe van de dag.
- Schema 3 migreert schema 1 en 2; behoud van beveiliging, offline/cloud, back-up en updater.
- 22 unit-/integratietests en 1 HTTP-smoketest geslaagd. Productiebuild, Firebase en grafische acceptatie nog niet gevalideerd.

## 1.1.0-alpha.1 — 10-12-2026 (fase 2)

- Interactieve 9×9-Mandala, domeinweergave en editors voor visie, 8 domeinen en 64 subdoelen.
- Schema 2 met automatische migratie van oude kluizen; dezelfde encryptie, eigenaarregels en back-upformaat.
- Vier mobiele navigatie-items en dashboardtellers voor ingevulde velden.
- Firebase-project-ID mag elke geldige ID zijn; de eigenaar-UID en het bijpassende authdomein blijven verplicht.
- 13 unit-/integratietests en 1 HTTP-smoketest geslaagd. Browser- en Firebase-emulatortests niet gevalideerd in deze omgeving.

## 1.0.0-alpha.1 — 10-12-2026

- Paarse responsive shell, dashboard, profiel en instellingen.
- Afzonderlijke Firebase-configuratie, Google-login, UID-gebaseerde fail-closed Security Rules.
- Versleutelde IndexedDB-opslag, lokale profielfoto, cloudrevisies en conflictkeuze.
- Lokale dependency-vrije demo, PWA-manifest en offline app-shell.
- Versleutelde JSON-profielback-up en herstel, broncode-updater en PWA-updatebanner.
- Unit-, HTTP-smoke- en Firebase Rules-tests, handleiding en acceptatiechecklist.
- Bekende beperkingen: geen realtime/background-sync, geen automatisch sleutelherstel; geen uitgevoerde Firebase-/browser-E2E-test door omgevingsbeperkingen.
