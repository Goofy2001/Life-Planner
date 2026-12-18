# Life Tracker — fase 9 beta.12 (1.8.0-beta.12)

Persoonlijke, Nederlandstalige PWA, onafhankelijk van Work Tracker. Fase 1: profiel, versleuteling, offline/cloud, back-up en update. Fase 2: interactieve Mandala Chart. Fase 3: doelenbeheer en persoonlijke principes. Fase 4: Habit Tracker en actiebeheer. Fase 5: Mijlpalen en Bucket List. Fase 6: Reflecties, dagboek en grotere versleutelde opslag. Fase 7: 90-dagencycli en geïntegreerd dashboard. Fase 8: Life Journey, levenshoofdstukken en jaaroverzichten. De applicatie behoudt dezelfde Firebase-configuratie, opslaglocatie en eigenaarbeperking.

## Routines en voortgang · beta.5 tot en met beta.12

Maak vóór de update een versleutelde back-up en synchroniseer openstaande wijzigingen. Werk alle apparaten bij voordat je weer gegevens invoert. De eerste opslag in deze versie schrijft schema 9. Oudere versies kunnen die kluis niet openen.

- **Vandaag** toont het huidige dagdeel, favorieten, de resterende tijd, maximaal drie acties en eventuele achterstand op periodedoelen. Via Tijd instellen geef je een dagelijks budget in minuten op. De inschatting gebruikt ingestelde minuten voor open vaste taken en periodedoelen die aandacht vragen. Drukke dag toont alleen essentiële gewoontes op Vandaag en in focus, tot je de optie uitzet of de dag wisselt.
- **Routines** maak je door bij gewoontes dezelfde routinenaam in te vullen. Kies de routine op Vandaag. Doorloop de stappen of bevestig de resterende eenvoudige stappen samen. Registraties met een hoeveelheid of een bestaande notitie blijven altijd afzonderlijk. De dagdelen wisselen om 12 en 18 uur bij het opnieuw tonen van het scherm.
- **Beheer** heeft een snelle editor, uitgebreide gegevens, sortering en groepsbewerkingen. Kies Eigen volgorde en versleep de handgreep of gebruik het menu. Selecteer zichtbare rijen en kies Meer bewerkingen om de routine, frequentie of hervatdatum te wijzigen. Een frequentiewijziging vervangt rustdagen. Pas geplande wijzigingen en speciale meetwijzen apart aan. De browser onthoudt filters en weergavekeuzes per modus, zonder zoektekst of routinenamen.
- **Meten** omvat geslaagde dagen, een dagelijkse minimumhoeveelheid, een periodetotaal en een minimum per sessie. Kies + Sessie om een meting toe te voegen. Twee keer 20 minuten voldoet aan een dagminimum van 30 minuten, maar levert geen afzonderlijke sessie van 30 minuten op. Week-, maand- en kwartaaldoelen houden rekening met vaste rustdagen. De melding over haalbaarheid gaat uit van de resterende geplande dagen.
- **Statistieken** vergelijkt 7, 30, 90 en 365 dagen met de vorige periode. Het percentage telt geplande dagen en afgesloten doelperiodes. Dagen zonder verplichting tellen niet mee. De langste reeks gebruikt de laatste 730 dagen. De tijdsbesteding is een schatting met de huidige tijd per sessie.
- **Mandala** toont activiteit via geslaagde registraties, afgeronde acties, mijlpalen en gekoppelde reflecties. Groen betekent activiteit in de laatste 30 dagen. Oranje betekent oudere activiteit en grijs geen registratie. Koppel doelen in het reflectieformulier. Open een subdoel om de samenhang met routines, acties, principes en de actieve cyclus te bekijken.

## Nieuw in beta.4 — gewoontes per periode

- Dag, Week, Maand en Kwartaal tonen elk hun eigen gewoontes. Dag bevat ook vaste weekdagen, intervallen en vrijblijvende gewoontes. Matrix behoudt het complete weekraster.
- Kies een datum om een check-in te doen. De voortgang telt geslaagde dagen per kalenderweek (maandag–zondag), kalendermaand of kalenderkwartaal. Elke dag telt maximaal één keer. Een korter schema begrenst het doel tot het aantal beschikbare dagen.
- Beheer groepeert alfabetisch per status. Filter op periode, status en levensdomein. Selecteer één of meer zichtbare gewoontes om te pauzeren, hervatten of archiveren. De wijziging gaat vandaag in, of morgen als er vandaag al een registratie is. Bewerk toekomstige schema’s afzonderlijk.
- Bestaande gegevens blijven bruikbaar. Werk de app op alle apparaten bij vóór je het eerste kwartaaldoel opslaat. Oudere versies herkennen deze frequentie niet.

## Nieuw in beta.3 — grote lijsten

- Vandaag toont maximaal vijf open gewoontes. Een check-in verplaatst de gewoonte naar **Gedaan**, waar je ze weer kunt openen.
- In **Gewoontes → Dag** staan vaste taken en gedeeltelijke registraties bovenaan. Week- en maanddoelen, vrijblijvende gewoontes, behaalde periodedoelen en eerdere registraties krijgen eigen uitklapbare groepen.
- Filter in Dag, Week en Beheer op levensdomein of zoek op gewoonte, doelnummer of doelnaam. Een gewoonte met meerdere domeinen verschijnt bij elk passend filter en slechts één keer in het totaaloverzicht.
- Het gegevensmodel en de synchronisatie blijven ongewijzigd.

## Nieuw in beta.2 — compact en snel

- Gewoontes: **Dag / Week / Beheer**, gegroepeerd per eerste gekoppelde levensdomein. Daglijst met zoekveld, optie om voltooide items te verbergen en periodevoortgang. Een gewone check-in zonder notitie kan met één klik worden geregistreerd of ongedaan gemaakt. Bestaande notities en hoeveelheden worden alleen via het check-informulier aangepast. Niet-geplande dagen en toekomstige dagen zijn niet rechtstreeks afvinkbaar in de matrix.
- Weekmatrix: maandag–zondag, aanklikbare dagen, vorige/volgende week en periodequota. Op smartphone horizontaal scrollbaar.
- Beheer: actieve, gepauzeerde, gearchiveerde en toekomstige gewoontes apart; bewerken, historie, pauzeren en archiveren via het driepuntjesmenu en bestaande editor. Koppelingen aan doelen in een inklapbare, doorzoekbare selector.
- Vandaag: directe registratie van gewoontes en acties, voltooide gewoontes ingeklapt; minder belangrijke dashboardonderdelen ingeklapt. Acties, doelen en principes als compacte rijen, met behoud van filters, details en geschiedenis. Algemene compactere stijlen, grotere aanraakvlakken op mobiel.
- Geen wijziging aan schema 8, Firestore Rules, encryptie of opslag. Cloudbewerkingen wachten nog steeds op de bestaande synchronisatieprocedure; snelheidswinst is voornamelijk minder navigatie en scrollen, niet een nieuwe synchronisatiearchitectuur.
- Teststatus: 88 unit-/integratietests en 1 HTTP-smoketest geslaagd. Browseracceptatie geblokkeerd (ERR_BLOCKED_BY_ADMINISTRATOR), productiebuild en Firebase-regeltests niet uitgevoerd wegens ontbrekende npm-dependencies; offline installatie kon die niet ophalen.

## Nieuw in fase 9 — kwaliteit, navigatie en gebruiksgemak

Deze eerste beta bevat alle acht voorgaande functionele fasen. Het gegevensschema blijft **8**, de encryptie, eigenaarbeperking, Firestore-regels, kluisindeling en .env blijven compatibel. Er is geen nieuwe Firebase-migratie nodig vanuit fase 8.

- Smartphone: één vaste navigatierij met Vandaag, Gewoontes, Acties, Doelen en Meer. Meer bevat alle veertien bestaande modules in logische groepen, plus zoeken. De actieve tab is herkenbaar en de onderbalk houdt rekening met de veilige schermrand. Desktop: gegroepeerde, zelfstandig scrollbare zijbalk die de actieve module in beeld houdt.
- Dagoverzicht: snelle knoppen voor check-in, nieuwe actie, dagelijkse reflectie, dagboek, focuscyclus en Mandala. De technische opslagkaarten staan niet meer prominent op het dashboard. Levensvisie kan worden opengeklapt. Alle eerdere inhoudelijke dashboardoverzichten blijven bereikbaar.
- Eenvoudige gewoontes zonder eerdere check-in zijn direct afvinkbaar. Meetbare gewoontes en bestaande check-ins blijven via het detailformulier bewerkbaar. Frequentie-, hoeveelheids- en meetvelden worden alleen getoond als ze relevant zijn. Datumvelden met dd-mm-jjjj voegen bij het typen van cijfers automatisch streepjes toe; de bestaande kalendercontrole blijft gelden.
- Globale zoekfunctie via vergrootglas of Ctrl/Cmd+K. Zoekt lokaal in ontgrendelde gegevens, accentongevoelig en op meerdere woorden; resultaten openen de bestaande module of het detailitem. Maximaal 60 resultaten tegelijk. Dagboek en reflecties, evenals archiefitems, zijn opt-in. Geen zoekopdrachten naar Firebase of een externe API. Zoekindex wordt gewist bij vergrendelen of verlaten van de zoekfunctie.
- Synchronisatie: een server-read van het kluismanifest vergelijkt de revisie. Bij dezelfde revisie hoeven ongewijzigde delen niet opnieuw gelezen te worden; bij gewijzigde revisie worden alle delen nog transactioneel gelezen. Schrijven blijft een atomaire kluiscommit met dezelfde limiet van 6 miljoen base64-tekens. Geen verandering aan Security Rules en geen automatische conflictoverschrijving. Bij storing blijft de lokale save bewaard; een mislukte cloudcontrole wordt niet als gesynchroniseerd gemeld.
- Back-up: import wordt eerst gevalideerd en ontsleuteld; bij bevestiging probeert de app een versleutelde veiligheidskopie van de huidige kluis te downloaden. Ook conflictkeuzes proberen een veiligheidskopie van de te vervangen versie te downloaden. Bewaar zelf vooraf een back-up, want browsers kunnen automatische downloads blokkeren. Herstel neemt de historie van de back-up over zonder een kunstmatige levensvisiewijziging toe te voegen. Optionele aanvraag voor persistente browseropslag in Instellingen (browser beslist).
- PWA: bij een update vanuit een ander tabblad wordt een actieve bewerking niet automatisch herladen. Sla eerst op; herlaad daarna via de updatebanner of heropen de app. Voortgangsmelding bij bewerkingen en behoud van invoer bij validatiefouten.
- Fictieve testdatabase: in lokale demomodus via Instellingen > Voorbeeldgegevens laden (vervangt uitsluitend de huidige demokluis na bevestiging). Ook `npm run sample` genereert lokaal een versleutelde voorbeeldback-up; wachtzin `life-tracker-demo-2026`. De meegeleverde `docs/voorbeeldkluis.json` is een fictieve demo-back-up, geen persoonlijke gegevens. Nooit in de echte cloudkluis importeren. Maak een eigen back-up voordat je een bestaande demo vervangt.
- Firebase-emulatorhotfix is integraal opgenomen: standaard 7 volle delen (3,5 MB) onder de lokale 4 MiB-grens; de opt-in 12-delen-test en de 6 MB-unit-tests blijven aanwezig. Alle 10 Rules-tests blijven verplicht bij deployment. Geen test-bypass en geen versoepeling van de regels.

### Bekende beperkingen van deze beta

88 unit-/integratietests en de HTTP-smoketest zijn lokaal zonder npm-dependencies uit te voeren. De concrete resultaten voor deze release staan in CHANGELOG en TESTPLAN. De grafische browseracceptatie werd geblokkeerd door het omgevingsbeleid; Vite-build, Firebase-emulator en echte cloudsync zijn niet in deze omgeving gevalideerd. De volledige 6 MB-cloudcommit is nog niet end-to-end bevestigd; de emulator kan hem weigeren door zijn 4 MiB-transportlimiet. Per-record cloudopslag, onafhankelijke gedeeltelijke uploads, foto's/bijlagen en pushmeldingen zijn niet toegevoegd: een veilige migratie van de kluisstructuur vraagt aparte integratietests. Beschouw deze release als beta, niet als geauditeerde productieversie. Zie `docs/TESTPLAN.md`.

## Eerder toegevoegd — fase 8 — Life Journey

- Persoonlijke tijdlijn: eigen levensgebeurtenissen met datum, titel, categorie, locatie, herinnering (10.000 tekens), optionele doelkoppelingen en hoofdstuk. Bewerken, archiveren en heropenen. Geen toekomstige prestatiedatums; gebruik acties of Bucket List voor plannen. Belgische datumnotatie. Zoeken en filters voor jaar, type, categorie, doel, hoofdstuk en archief. Paginering per 30 gebeurtenissen.
- Automatische bronverwijzingen naar bereikte mijlpalen, beleefde bucketlistitems, afgeronde of stopgezette cycli en voltooide periodieke reflecties. Eerdere afrondingsdatums worden uit de bestaande historie gehaald en per bron/datum ontdubbeld, ook als het item heropend of gearchiveerd is. Bronlabels, notities en doelkoppelingen worden live uit het bronitem gehaald; geen historische titelversie tenzij die bron ze zelf heeft. De reflectiedatum is de begindatum van haar periode, geen aparte afronddatum. Geen dubbele opslag van deze tijdlijnregels.
- Dagboek- en dankbaarheidsvermeldingen en reflectietekst zijn standaard verborgen in de tijdlijn, maar optioneel zichtbaar. Titels van voltooide periodieke reflecties zijn standaard wel zichtbaar. Concepten worden nooit opgenomen. Dit is een weergavefilter, geen extra toegangsbeveiliging binnen een geopende kluis.
- Levenshoofdstukken: titel, start, optioneel einde en beschrijving, archiveren/heropenen; hoofdstukken mogen overlappen. Expliciete koppeling heeft voorrang op automatische opname van ongekoppelde gebeurtenissen binnen de periode. Een expliciete koppeling mag buiten de periode liggen. Geen duplicatie van gebeurtenissen in de kluis.
- Jaaroverzicht met aantallen per gebeurtenistype, relevante hoofdstukken en tijdlijn. Ook tussenliggende hoofdstukjaren zijn selecteerbaar. Aantallen zijn gebeurtenissen, geen levensscore. Op het dashboard staan drie recente gebeurtenissen/prestaties.
- Levensvisiegeschiedenis: bewaarde voor/na-tekst bij elke daadwerkelijke wijziging vanuit profiel of Mandala vanaf fase 8. Oudere visies kunnen niet worden gereconstrueerd. Bij herstel of cloud-pull wordt de aangeleverde geschiedenis overgenomen, niet als lokale wijziging aangevuld.
- Schema 8: migratie van schema 1–7, dezelfde eigenaar-UID, kluisindeling (max. 6 miljoen base64-tekens), AES-GCM, offline opslag en back-upformaten. Maak vooraf een versleutelde back-up. Update alle apparaten voor nieuwe wijzigingen; oudere versies kunnen schema 8 niet lezen. Geen nieuwe Firebase-configuratie nodig. Foto's en bestanden bij gebeurtenissen zijn niet voorzien.

### Firebase-test die bij fase 7 bleef hangen

De tien beveiligingstests blijven verplicht bij deployment. De laatste test schrijft via lokale REST-commit standaard een manifest en **zeven** delen van elk 500.000 tekens (3,5 MB); hij controleert weigering van een indringer en een ongeldig manifest met 13 delen, daarna acceptatie en inhoud van alle zeven delen. HTTP-timeout 30 seconden, Node-testtimeout 45 seconden. Voor een emulator die meer dan 4 MiB ondersteunt kun je de volledige test expliciet uitvoeren: `LIFE_FULL_VAULT_TEST=1 npm run test:rules`. Een mislukking is een echte mislukking; geen fallback of bypass. De regels en capaciteit van de app zijn onveranderd. De Firebase-versie blijft de vastgepinde versie uit het pakket; de updater kan een lokaal aangepaste dependencyversie vervangen. De emulatortests zijn hier niet uitgevoerd; bevestig op je eigen computer met `npm run test:rules`.

## Eerder toegevoegd — fase 7 — 90-dagencycli en dashboard

- Kies **90 opeenvolgende kalenderdagen** (startdatum inclusief), maximaal vijf bestaande focusdoelen en optioneel maximaal 100 gewoontes, 100 acties en 100 mijlpalen per cyclus. Koppelingen zijn expliciet, niet automatisch afgeleid uit de doelen. Nieuwe cycli starten als gepland; één actieve cyclus tegelijk. Activeren kan binnen de geplande periode; het einde wordt niet verschoven bij latere activatie. De startdatum staat vast na activatie, andere velden en koppelingen blijven aanpasbaar.
- Dertien evaluatievensters vanaf de startdatum; de laatste week telt zes dagen. Evaluaties kunnen vanaf de eerste dag van het venster worden ingevuld, met optionele score 1–10. Een evaluatie bewaart de eerste momentopname (incl. focusdoelnamen en meetdatum); tekst en score zijn aanpasbaar zolang de cyclus actief is. Een vroeg ingevulde evaluatie is dus geen volledige weekmeting. De actuele cijfers bij nog niet ingevulde weken worden live berekend en kunnen wijzigen.
- Voortgang: succesvolle dagen per gekoppelde gewoonte (ook vrijwillige/extra check-ins, geen nalevingspercentage); gekoppelde acties waarvan de huidige afrondingstijd in het meetvenster valt; gekoppelde mijlpalen met huidige prestatiedatum in het venster. Een heropend item kan uit actuele cijfers verdwijnen; eerder bewaarde evaluaties veranderen niet. Voltooide items vóór de cyclus tellen niet mee. De tijdsbalk is geen doelenscore. Geen kunstmatig samengesteld succespercentage.
- Afsluiten vanaf dag 90, vroeger stopzetten met eindevaluatie, archiveren en uit archief halen. Afgeronde/stopgezette cycli zijn alleen-lezen behalve archiveren. Eindevaluatie bewaart momentopname tot laatste geplande dag of stopdatum. Historische cycli kunnen kalenderdata overlappen; slechts één kan actief zijn. Geen automatische herstart of automatische afsluiting.
- Dashboard: actieve cyclus, huidige week openen, focusdoelen, gekoppelde voortgang, acties voor vandaag, achterstallige acties, verstreken doeldatums en mijlpalen tot zeven dagen vooruit. Deze aandachtspunten staan los van de cyclus en bevatten alle open relevante items. De eerdere dashboards voor gewoontes, principes, reflecties en prestaties blijven beschikbaar.
- Schema 7, leesbare migratie uit schema 1–6, dezelfde AES-GCM-envelop, Firebase-regels, kluisindeling, 6 miljoen base64-tekens, .env, lokale opslag en back-upformaten. Geen nieuwe Firebase-instellingen nodig voor een bestaande fase 6-installatie. Exporteer eerst een back-up, synchroniseer, sluit oudere clients en werk alle apparaten bij. Oudere versies kunnen na de eerste schema 7-save de nieuwe kluis niet meer openen. Test eerst de demo. Geen pushmeldingen of automatische 90-dagenplanning.

## Eerder toegevoegd — fase 6 — Reflecties & persoonlijk dagboek

- Dagelijkse, wekelijkse (maandag–zondag), maandelijkse en jaarlijkse reflecties. Eén per periode, ook wanneer gearchiveerd. Kies in het nieuwe formulier een datum uit een eerdere periode om die alsnog te registreren.
- Vrij persoonlijk dagboek en afzonderlijke dankbaarheidsvermeldingen; meerdere per dag mogelijk. Per vermelding: titel, vrije tekst (max. 20.000 tekens), drie dankbaarheidsvelden, tags, optionele stemming en energie (1–5). Periodieke reflecties bevatten vier extra vragen: wat ging goed, wat was moeilijk, wat leerde ik en wat neem ik mee?
- Optionele evaluaties van levensdomeinen (1–10) en principes (1–5), met vrije toelichting. Historische labels worden opgeslagen zodat een latere naamswijziging de oude beoordeling niet wijzigt. De inzichten tonen dagelijkse gemiddelde stemming/energie en de laatste twaalf afgeronde, niet-gearchiveerde scores per domein en principe. Scores zijn beschrijvend, geen klinische beoordeling.
- Concepten, afronden, bewerken, archiveren en heropenen. Zoek op inhoud, tags en evaluaties; filter op type, periode en status. Geschiedenis bevat eerdere vermeldingen, geen versies van elke tekstbewerking. Geen automatisch opslaan tijdens typen; klik Opslaan. Archiveren is geen permanente verwijdering. Geen foto’s, bestanden of herinneringsnotificaties in deze alpha.
- Dashboard: huidige dag/week/maand/jaar openen of starten; geen pushmeldingen of automatische reflecties.
- Opslag: maximaal 6.000.000 base64-tekens (ongeveer 4,5 MB ruwe ciphertext), maximaal twaalf Firestore-delen van 500.000 tekens plus één manifest. Alle gegevens worden als één AES-GCM-envelop versleuteld en de ciphertext wordt daarna opgesplitst. De volledige kluis blijft één conflicteenheid en wordt bij elke synchronisatie volledig gelezen/geschreven. Dit is een begrensde capaciteitsuitbreiding, geen onbeperkte recordgebaseerde database. Bij overschrijding wordt opslaan geweigerd vóór de lokale schrijfactie. Geen automatische verwijdering of compressie.
- Schema 1–5 en back-upversie 1 worden nog gelezen. Nieuwe gegevens gebruiken schema 6 en back-upversie 2. Bestaande cloudgegevens (format 1) worden bij de eerste succesvolle schrijfactie via één transactie omgezet naar format 2, zonder de oude kluis vooraf te wissen. De nieuwe Security Rules moeten vóór gebruik van de nieuwe cloudclient worden gepubliceerd; `npm run deploy` doet dit. Fase 6 blijft dezelfde IndexedDB-scope en Firebase-project-ID gebruiken. De wachtzin blijft dezelfde. Na cloudmigratie kunnen oudere clients niet terugschrijven.
- **Extra belangrijk:** sluit en update alle oudere clients voordat je de eerste fase 6-wijziging maakt. Maak vooraf een versleutelde fase 5-back-up en synchroniseer. Probeer eerst de demo of een afzonderlijk testproject. Test ook het ophalen op een tweede apparaat. Terugrollen van broncode alleen draait de migratie niet terug. Bewaar een fase 5-back-up, maar herstel die niet zomaar in een oudere client tegen de gemigreerde database. Herstel oude data met fase 6; voor een volledige rollback is een apart test-/herstelproject of gecontroleerde administratieve migratie nodig.

## Eerder toegevoegd — Fase 5: Mijlpalen en Bucket List

- Mijlpalen: eenmalige prestaties en meetbare doelen of persoonlijke records. Stel een startwaarde, doelwaarde, eenheid en richting (hoger of lager) in. Log meerdere metingen per dag met datum en notitie. De voortgang gebruikt de beste geregistreerde waarde; de laatste waarde wordt afzonderlijk getoond. De grafiek toont de gemeten waarden en huidige doelwaarde. Er wordt niet automatisch afgerond: kies Bereikt en de datum waarop de prestatie is bereikt. Een meetbaar doel vereist een kwalificerende meting op of vóór die datum.
- Statussen: Gepland, Actief, Bereikt, Gearchiveerd. Archiveer zonder de metingen of afrondingsdatum te verliezen. Heropenen uit archief herstelt de vorige status; om een bereikt doel opnieuw actief te maken kies Actief in Bewerken. Status- en doelhistorie bewaart eerdere start- en doelwaarden, streef- en afrondingsdatums. Correcties of verwijderen van metingen kan bij open mijlpalen; bij een afgesloten mijlpaal moet je deze eerst actief of gepland maken. Correcties vervangen de oude meting (geen auditlog van meetcorrecties). Meetwijze, eenheid en richting mogen niet wijzigen zolang metingen bestaan.
- Bucket List: naam, motivatie, categorie, locatie, prioriteit, streefdatum, datum beleefd, herinnering en statussen Op de lijst, In voorbereiding, Beleefd, Gearchiveerd. Zoek op naam, beschrijving, categorie en locatie; filter op status, prioriteit en gekoppeld doel. Geen foto- of bestandsbijlagen in deze release.
- Beide modules kunnen aan nul, één of meerdere ingevulde doelen en bestaande acties worden gekoppeld. Open een gekoppeld doel of actie vanuit de detailpagina, of maak een gekoppeld item aan vanuit het doel of de actie. Koppelingen beïnvloeden de statussen van doelen en acties niet automatisch. Dashboard toont komende/achterstallige mijlpalen en recente prestaties.
- Bijwerken: schema 5 wordt bij lezen automatisch opgebouwd uit schema 1–4. Destijds bleven de AES-GCM-kluis, IndexedDB, back-upformaten, Firebase-regels en synchronisatie gelijk. Geen nieuw Firebase-project nodig. Gegevens beginnen leeg in de nieuwe modules; bestaande data wordt niet overschreven.
- De vroegere limiet van 700.000 base64-tekens is vanaf fase 6 verhoogd naar 6.000.000.

## Behouden uit fase 4 — Gewoontes en acties

- Gewoontes: dagelijks, vaste weekdagen, X keer/week, X keer/maand, elke X dagen en vrijblijvend. Kies afvinken of een kwantitatief dagdoel met eenheid. Koppeling aan nul, één of meerdere ingevulde Mandala-doelen.
- Dagelijkse check-ins: gedaan, gedeeltelijk (automatisch bij een te lage hoeveelheid), overgeslagen, gemist en niet ingepland. Correcties en verwijderen van individuele check-ins zijn mogelijk. Geen check-ins op toekomstige dagen of in een inactieve periode. Een actieve gewoonte mag ook op een niet-ingeplande dag worden gedaan.
- Historie: 31 dagen per gekozen einddatum, met schemahistorie en week-/maandvoortgang. Bij wijziging van frequentie, doelhoeveelheid, pauze of archief kies je een ingangsdatum vanaf vandaag, na bestaande check-ins en niet vóór het laatste schema. De eerdere regels blijven bewaard. Een reeds lopende quota-periode wordt gesplitst op de ingangsdatum; het quotum per segment is begrensd door het aantal dagen in dat segment. Een gewijzigde frequentie herberekent afgesloten eerdere periodes niet. Een interval begint opnieuw bij het nieuwe schema.
- Week-/maandquota tellen unieke succesvolle dagen, niet meerdere sessies op één dag; de hoeveelheid is een doel per check-in. Vrijblijvende gewoontes krijgen geen automatisch gemiste dagen. Kalenderweken beginnen maandag.
- Acties: Inbox, Vandaag (inclusief achterstallige geplande of uiterste datum), Deze week, Later, Wachtend, Afgerond, Archief en Alle acties. Status, prioriteit, deadline, uitvoerdatum, notities, subtaken, zoekfunctie en filters op doel/prioriteit. Archiveren bewaart de eerdere status en eventuele afrondingsdatum; heropenen uit archief herstelt die status. Afgeronde acties heropenen als Inbox. Mijlpaalkoppelingen zijn vanaf fase 5 beschikbaar.
- Dashboard: dagelijkse check-ins en acties voor vandaag. Doeldetails tonen gekoppelde gewoontes en acties, met navigatie en aanmaken. Principes blijven afzonderlijke richtlijnen.
- Alle nieuwe gegevens zijn opgenomen in dezelfde versleutelde kluis, ook offline, bij synchronisatie en back-up. Vanaf fase 6 bedraagt de harde limiet 6.000.000 base64-tekens. Grote dagelijkse logvolumes kunnen deze sneller bereiken: controleer capaciteit in Instellingen, maak regelmatig back-ups. Geen pushnotificaties, automatische taakrecurrence of externe agenda in deze alpha.

## Behouden uit fase 3 — Doelen en principes

- **Doelen:** de 64 vaste Mandala-subdoelen zijn de doelen. Geen dubbele invoer. Kies + Doel toevoegen om een lege plaats te vullen; open Doeldetails & principes vanuit de Mandala. Titel en beschrijving worden in beide weergaven gedeeld.
- Status: Toekomstig, Actief, Onderhouden, Gepauzeerd, Voltooid, Gearchiveerd. Prioriteit: Niet ingesteld, Laag, Normaal, Hoog. Optionele doeldatum (dd-mm-jjjj), huidige situatie, motivatie en notities.
- Zoek op titel, beschrijving, domein, motivatie, situatie of notities. Filter op domein, status en prioriteit. Archiveren bewaart doel, Mandala-plaats, principes en geschiedenis; heropenen zet de status op Toekomstig. Een bestaande titel wissen is niet toegestaan: archiveer het doel in plaats daarvan.
- **Principes:** voeg persoonlijke richtlijnen toe per doel, bewerk ze, koppel aan een ander ingevuld doel, markeer als favoriet, archiveer of heropen. Zoek op tekst of doeltitel en filter op doel, favoriet en archiefstatus. Een principe is geen taak of KPI. Principes van gearchiveerde doelen blijven toegankelijk; het principe van de dag sluit ze uit.
- **Geschiedenis:** vorige versies van doelen en principes zijn zichtbaar in de detailweergave (ook wanneer de titel of beschrijving vanuit de Mandala wordt gewijzigd). Ongewijzigd opslaan maakt geen nieuwe versie. Favoriet-, status- en archiefwijzigingen worden eveneens vastgelegd. Historische koppelingen bewaren het doel-ID, de huidige doeltitel wordt getoond. Geschiedenis is leesbaar, niet rechtstreeks herstelbaar.
- Het principe van de dag roteert deterministisch uit de actuele principes van niet-gearchiveerde doelen, op basis van de lokale kalenderdag. Geen notificaties of achtergrondtaak. Favorieten zijn een filter, geen dagelijkse voorkeur.
- Geen automatische import van je persoonlijke 64 doelen of principes: ingevulde Mandala-titels worden automatisch hergebruikt; lege plaatsen blijven leeg.
- De kluis blijft één versleutelde envelope, vanaf fase 6 verdeeld over meerdere Firestore-documenten. De nieuwe limiet is 6.000.000 base64-tekens; lange notities en veel geschiedenis kunnen die bereiken. Opslaan wordt dan geweigerd vóór de lokale schrijfactie, zonder geschiedenis af te kappen. Test met 64 doelen en 512 korte principes slaagt; dit is geen garantie bij alle maximale velden. Bij zeer omvangrijke logs/dagboeken blijft verdere opsplitsing per record een toekomstig aandachtspunt.

### Bestaande installatie bijwerken

Maak in je huidige versie eerst een versleutelde back-up, synchroniseer alle apparaten en sluit oude tabbladen. Pak deze ZIP **naast** je bestaande projectmap uit. Open een terminal **in je bestaande projectmap** (de mapnaam mag nog fase 1 zijn als je eerder de updater gebruikte):

```bash
npm run update -- ../life-tracker-1.8.0-beta.2
npm run deploy
```

De `.env`, bestaande Firebase-project-ID en eigenaar-UID blijven behouden. Open de bestaande hosting-URL en installeer de PWA-update als die wordt aangeboden. Open alle apparaten opnieuw met beta.12 voordat je wijzigingen aanbrengt. Schema 1–8 worden bij lezen in het geheugen naar schema 9 gemigreerd; pas bij opslaan wordt schema 9 geschreven. Oudere clients kunnen schema 9 niet lezen. Forceer nooit een verouderde lokale kluis over een nieuwere cloudversie. Test herstel van de oude back-up in de afzonderlijke demo en controleer daarna de eerste cloudmigratie.

## 1. Direct proberen zonder Firebase of npm-installatie

Vereist Node.js 22.12 of nieuwer, een recente browser en voldoende opslag. Pak de ZIP uit en open een terminal in de projectmap:

```bash
npm run demo
```

Open **http://127.0.0.1:4180**. Kies *Open lokale demo*, maak een wachtzin aan van minstens 12 tekens en bewerk je profiel. De demo gebruikt geen externe API's. Het is echte lokale opslag, geen tijdelijke mock. Bewaar de wachtzin. De demo werkt offline na de eerste succesvolle PWA-cache-installatie. De lokale HTTP-server bindt uitsluitend aan loopback; deze URL is niet rechtstreeks bereikbaar op je smartphone. Voor smartphonegebruik is HTTPS-hosting aanbevolen.

De browseropslag is gebonden aan de origin (protocol, domein en poort). De demo op 4180, Vite op 5178, preview op 4178 en de Firebase-hosting zijn dus **verschillende lokale opslagplaatsen**. Gebruik een versleutelde back-up om gegevens te verplaatsen. Demo en cloud hebben bovendien gescheiden opslagrecords, ook op dezelfde origin.

## 2. Ontwikkelomgeving en productiebuild

```bash
npm install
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

9. Open `https://<jouw-project-id>.web.app`. Meld aan met Google en kies een lange unieke kluiswachtzin. Op een tweede apparaat gebruik je **dezelfde** Google-identiteit en kluiswachtzin. Google-login vervangt de kluiswachtzin niet. Op het tweede apparaat verschijnt na het ophalen van de bestaande cloudkluis alleen de ontgrendelformulier.

## 4. Dagelijks gebruik

- **Overzicht:** centrale levensvisie, opslagstatus, laatste wijziging het principe van de dag en voorproef van volgende modules.
- **Mijn profiel:** naam, geboortedatum (dd-mm-jjjj), visie, bio en optionele lokale profielfoto. Foto's worden verkleind naar 256×256 en lokaal versleuteld; ze worden niet naar Firestore gestuurd en zijn niet opgenomen in de profielback-up.
- **Instellingen:** verbindingsstatus, cloudrevisie, synchronisatie, back-up, herstel, vergrendelen, afmelden en updates.
- Profiel opslaan schrijft eerst naar IndexedDB. Cloudmodus probeert vervolgens te synchroniseren als internet beschikbaar is. Bij herverbinding, openen van de kluis of handmatig synchroniseren wordt opnieuw geprobeerd. Er is geen permanente realtime listener, geen automatische achtergrondsynchronisatie als de app gesloten is.
- Bij twee apparaten met uiteenlopende wijzigingen verschijnt een conflict. Download eerst een lokale back-up en kies daarna bewust de cloudversie of behoud de lokale versie. De volledige kluis is één conflict-eenheid; geen veld-voor-veld merge. Bij een andere cloudwachtzin wordt deze expliciet gevraagd.
- Vergrendelen wist de sleutel uit de actieve appstate; afmelden beëindigt ook de Google-sessie. Een al bekende cloudkluis kan offline worden ontgrendeld zolang de lokale Firebase-sessie en IndexedDB beschikbaar blijven. Eerste cloudlogin vereist internet.

## 5. Back-up en herstel

Instellingen > Back-up downloaden. Bewaar het JSON-bestand en de bijbehorende wachtzin apart. De back-up bevat de volledige versleutelde kluis inclusief alle dagboeken en reflecties, geen plaintext profiel, accountgegevens of foto. De exportdatum en cryptografische metadata zijn zichtbaar.

Om te herstellen: open/maak een kluis, kies Back-up herstellen, selecteer het bestand en geef de **wachtzin van de back-up** in. Na bevestiging wordt de kluis opnieuw versleuteld met de sleutel van de geopende kluis. Cloudmodus synchroniseert vervolgens volgens de normale revisieregels. Herstel is vervangend, geen merge. Een fase 1-back-up bevat geen Mandala; fase 1- en fase 2-back-ups bevatten geen doelmetadata of principes. Herstel van een oudere back-up vervangt deze nieuwe gegevens door lege waarden. Maak vooraf een back-up van de huidige gegevens. Een vergeten wachtzin kan niet worden hersteld; zonder een geldig wachtwoord is ook de back-up niet bruikbaar.

## 6. Updates — behoud gegevens en Firebase-configuratie

**Broncode-update:** maak eerst in de app een versleutelde back-up. Pak de nieuwe officiële ZIP **naast** je bestaande projectmap uit. Open de terminal in de bestaande projectmap en voer uit:

```bash
npm run update -- ../life-tracker-1.8.0-beta.2
```

Het script maakt een broncodeback-up `.update-backup-...`, vervangt alleen de bekende projectbestanden, behoudt `.env` en andere lokale configuratie, genereert de Rules opnieuw en draait `npm install`, `npm test` en `npm run build`. Bij een mislukte stap wordt de broncode teruggezet; herstel daarna de oude dependencies/build met `npm install` en `npm run build`. Alleen vertrouwde release-ZIP's gebruiken: het script voert de nieuwe package-scripts uit. De updater verwerkt uitgepakte mappen, geen ZIP's rechtstreeks, en downloadt geen updates automatisch.

**Cloud publiceren:** `npm run deploy`. Geen automatische deployment bij de lokale bronupdate. De bestaande Firebase-database wordt niet gewist. Houd de hosting-origin en het project-ID gelijk om de opslag en sessie te behouden.

**PWA-update:** na een nieuwe build/deploy toont de app een updatebanner zodra de nieuwe worker klaarstaat. Sla eerst wijzigingen op en klik Update installeren. In Instellingen kun je ook handmatig controleren. De nieuwe service worker verwijdert uitsluitend oude Life Tracker app-shell-caches, nooit IndexedDB. Ook een gesloten en heropende app kan de update activeren. De fallback is het browservenster opnieuw openen.

## 7. Tests

| Commando | Wat wordt getest? |
|---|---|
| `npm test` | Profielschema, datumnotatie, AES-GCM, verkeerde wachtzin, tampering, back-up, revisiebeslissingen, lokale foto, Mandala, legacy-migratie, doelen, principes, archief, geschiedenis, capaciteit en veilige HTML-weergave, reflecties, periodegrenzen, grote kluis, chunk-integriteit |
| `npm run test:smoke` | HTTP demo, manifest, complete precache, blokkeren van privébestanden (poort 4180 moet vrij zijn) |
| `npm run test:rules` | Toegang eigenaar, afwijzing andere gebruikers/anonymous/non-Google, veldvalidatie, revisies, verboden collecties/lijsten/delete, migratie naar format 2, delen, downgrade en verkleinen |
| `npm run build` | Bundeling met Vite en genereren service worker |

Zie `docs/TESTPLAN.md` voor de functionele eind-tot-eindtests en teststatus, `docs/ARCHITECTUUR.md` voor de beveiligingsarchitectuur. `npm install` en `npm audit` lokaal uitvoeren; dit pakket bevat geen node_modules of gegenereerde lockfile (npm-dependencies zijn hier niet geïnstalleerd). De directe versies zijn vastgezet; de eerste installatie genereert de lockfile voor reproduceerbare volgende installs.

## 8. Bestanden

- `src/` — JavaScript UI, model, cryptografie, IndexedDB, Firebase adapter en CSS.
- `public/` — PWA manifest en iconen.
- `scripts/` — lokale demo, configure, deploy, update en SW template.
- `firestore.rules.template` — eigenaarregels; `firestore.rules` standaard fail-closed tot configuratie.
- `tests/` — geautomatiseerde unit-, smoke- en Rules-tests.
- `docs/` — technische documentatie en acceptatiechecklist.

**Alpha-status:** niet gebruiken als enige opslag van belangrijke gegevens. Test eerst de Rules, login, build, offline werking, herstel en updates in je eigen omgeving. Geen externe security-audit uitgevoerd.
