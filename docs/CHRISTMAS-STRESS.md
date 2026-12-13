# GTanjA: full gjennomspeling og stresstest

**Grunnlag:** julekandidaten `30facb7`, berre julegreina. Ingenting er publisert.
Rekkjefølgje: finn og reproduser feil før vurdering; ikkje likestill eit komplett modelltestløp med ein komplett spela kampanje.

## Kva dei ulike testane beviser

- **Nettlesar og vanlege spelkontrollar:** starta det lokale spelet og brukte UI/keyboard/touch eller eit simulert standard-gamepad. Ingen fysisk PS5-kontroll er brukt.
- **Nettlesar med testplassering:** same grafikkmotor, logikk og UI, men testverktøyet plasserer bilen, eit objekt eller ein NPC før eit scenario. Delane som er plasserte er ikkje køyrde.
- **Modell/vegnett:** skannar register og spelreglar eller reknar ruter; dokumenterer ikkje ordinær innlasting, køyring, menytreff eller speleoppleving.

## Mål og dekning

| Område | Faktisk dekning | Attstår |
| --- | --- | --- |
| Kampanje | 20/20 kapittel og 74/74 steg passerte i eitt ferskt nettlesarlager, med testplassering mellom stadene. Separat modelltest: 84 gjenopptakingar og 104 ruteetappar (om lag 40 km). | Full samanhengande kampanje med faktisk reise og full ryggjeprøve med ordinære styringssignal. |
| Bykart | Alle 60 kartval viste gyldig reisemål og fungerande rutestatus frå ny start. Same veggraf fann rute for alle 3 540 ordna par. | Veggraf er ikkje gjennomkøyring. Fysisk køyreprøve per region går separat. |
| Kontinuerleg køyring | SafeHouse → Hagesenteret: 135,2 meter frå faktisk ny start til kontrollert stopp, med Tanja kopla, utan testplassering undervegs. | Fleire kartregionar og køyring gjennom heile kampanjen. |
| Nett og defekt lagring | Simulerte feil mot begge engine-CDN-ar. Feilskjermen kom opp, og «Prøv på nytt» starta spelet via reserve-CDN. Ugyldig lagra JSON stoppa ikkje oppstart. | Fysisk eining og mange sesjonar over svak nettlinje. |
| Sideoppdrag | Runtime: 46 jobbar i registeret, inkludert éin gøymd, pluss 9 trafikkhendingar, 18 levande episodar og 6 Load Master-minispel. | Livssyklus via meny, fysisk køyring, avslutning og lagring har ulik dekning per type. |
| NPC | Runtime: 27 gåande/tilsette modellar, av dei 16 med samtale, pluss 3 rivalar som kan møtast parkert. Håkon har separat kassepanel; Elgopaten har særskild interaksjon. | Verifiser den spelbare dialogvegen person for person; modellar utan dialog er ikkje samtalar. |
| Berging | Isolerte scenarier i faktisk køyremotor; eigen logg skal skilja kollisjon frå veikantvern, og om ei gjenoppretting faktisk vart utført. | Konkrete fastkøyringsscenario og framdriftstap må vurderast før godkjenning. |

## Reprodusering

Testane er lokale og skriv ikkje til Pages. Frå repo-rota, bruk Playwright og Chromium som i `CHRISTMAS-RELEASE.md`.
- `node preview-ow3/first-playthrough-preflight-314.mjs`: kampanjemodell og veggraf.
- `CANDIDATE_ONLY=trip node tests/christmas-entry.mjs`: samanhengande tur SafeHouse → Hagesenteret.
- `node tests/stress-world.mjs`: nett-/oppstartsfeil og kart (skriver JSON for kartdekning).
- `node tests/stress-driving.mjs`: samanhengande køyrebein etter testplassering ved kvart regionsutgangspunkt.

## Førebelse funn frå baseline

1. **Lagring, høg prioritet:** kandidatens hovudspel brukar julelageret, men innebygd Load Master vart opna utan juleparameter og brukte førehandsvisingslageret. Repro med dei originale lagringsskripta: utkast vart skrive under `gtanja.preview.ow3:`; julehovudspelet kunne verken lesa eller rydda opp i det. Det kan òg skilja rekordlista i hovudspelet frå poenga i Load Master. Kandidatretting under nettlesarverifisering i eiga utsjekking.
2. **Trafikkmelding:** brannbiloppdraga Campingbrannen og Bergingspatruljen merkte faktisk brannbilen «Buss – havari». Trafikkmodellen brukar busschassis for same køyretøyform. I ei sekundær navigasjonsløype kan Bergingspatruljen i tillegg rute til havariet når første oppdragsstopp er Bilverkstaden; det vart identifisert i koden, ikkje stadfesta som feil i den vanlege spelhandlinga.
3. **SafeHouse:** med testplassering vart vogntoget faktisk ståande mot ei intern hindring ved gasspådrag. Begge bergingsknappane er avgrensa bort på heimelotet. Om vanleg rygging løyser situasjonen vert testa; dette er ikkje enno ein stadfesta total fastlåsing.

## Verifisert oppfølging

- **NPC:** 19/19 spelbare ordinære samtalar gjekk gjennom opning, svar, historikk, gjenteken helsing og avslutting. Alle 19 besøksteljarane overlevde faktisk omlasting. Bilen vart plassert ved kvar person; rivalane vart plasserte i parkert tilstand. Håkon sitt kassepanel svara og skreiv inngangskvittering i ein separat nettlesartest. Ti andre namngjevne menneskemodellar har ikkje «Snakk». Elgopaten passerte modelltest; nettlesarinteraksjon ikkje ferdig. Test: `node tests/stress-npc.mjs`.
- **Berging:** testplassering først, så vanlege tastar. Ved tre, sjøkant, austgrense, 54 % bakke og BIR-hindring heldt hengaren seg kopla. Ei 90-graders sakseform retta seg til om lag 10 gradar etter 7,6 m framover. Grand Tour overlevde treff mot austgrensa. Ingen stadfesta krasj i desse fullførte køyretestane. Heimelotet gav fastkøyring utan bergingsknapp; korrigert ryggjetest stoppa i Chromium-oppstarten og kan ikkje avgjera om bilen kan ryggast laus. Ingen særskilt autovernkollider vart identifisert i dette testkartet. Test: `node tests/stress-recovery.mjs`.
- **Vegtest ved hamna:** etter testplassering på veg ved Hamna gjekk bilen samanhengande 48,7 m til innan 5,4 m frå Båtslippet. Han stansa med Tanja kopla, utan ny plassering eller berging. Dette kjem i tillegg til den tidlegare ny-spelar-turen på 135,2 m.
- **Load Master:** live baseline-repro viste tre lasta objekt i feil lagringsrom. Objekt vart tekne opp att etter omlasting av ramma (ikkje dokumentert tapt last ved omlasting). Isolert retting passerte Chrome-test av dei faktiske lagringsskripta med spelmodulane blokkerte: rammeomlasting, oppheving av juleutkast og urørt førehandsvisingsdata. Seinare live regressionstest dokumenterte den komplette lagringsrunda på rettingsgreina.

### Ferdig og uferdig nettlesardekking

- **Kampanje:** «Sorteringsdebut» gjekk til synleg kapittelbelønning, 2 stjerner og 160 kredittar. Valde medvite feil svar før den rette løysinga, pakka og godkjende last, sorterte alle tre kollia med spelknappane og køyrde ut BIR-porten. Plassering mellom oppdragsstadene var syntetisk. Deretter passerte alle dei 20 kapitla og alle 74 stega i same ferske nettlesarlager utan førehandssådd kapittelframdrift: 82 quizval, 292 DOM-handlingar, to reelle lastgodkjenningar, ti BIR-sorteringar, to køyrde BIR-utpasseringar og finalen med Rolf. Feilsvar var medvite: 40/60 stjerner. Appen starta med grafikk, men automatisk teikning vart stoppa under det lange testløpet. Dei 20 kapittelstartane og 74 oppdragsstadene vart testplasserte; to krav til ryggjedistanse og éi Academy-målplassering vart sette av testen. Dette er ein full UI-/framdriftstest, ikkje ein kontinuerleg køyrd kampanje.
- **Sideoppdrag:** 36 av 37 vanlege oppdrag har fullført synleg livssyklus i nettlesaren i minst éi køyring (108 stadfesta steg). Bosruta kom gjennom tre hentesteg og første sortering, men den første nettlesartesten fullførte ikkje heile oppdraget. Testen brukar ekte spelhandlingar og testplassering ved kvart stopp; automatisk teikning vart stoppa etter nettlesaroppstart. Han er ikkje 36 manuelt køyrde oppdrag. Dei 73 definerte jobbane og hendingane passerte ein separat modelltest med 207 steg; dei seks Load Master-minispela passerte eigne poengtestar. Tre løp, fem is-/fjellaktivitetar, ni trafikkhendingar, 18 levande hendingar og seks Load Master-minispel har ulik dekning; sjå testen, ikkje rekn dei som fullt spela.
- **Vestleg vegtest:** Bilverkstaden → Postterminalen gjekk samanhengande 80,3 m frå testplassering ved vegen, til stopp innan 5,4 m frå målet, med hengaren kopla.
- **Lagringsretting:** isolert greina `christmas-stress-fixes`, commit `cfe1636`. Baseline demonstrerte at alle tre pakka objekt vart gjenoppretta etter omlasting og kunne godkjennast. Etter godkjenning låg både gamalt utkast og rekord i **førehandsvisinga**, ikkje julelageret. Den isolerte rettinga har bestått ein separat, faktisk nettlesartest av lagringsskripta; full Load Master runde med rettinga er eit eige godkjenningskrav.

## Neste testport (inga publisering)

1. Integrer den smale Load Master-rettinga i neste julekandidat etter verifisering av samanslåinga. Den komplette live-regresjonstesten på rettingsgreina gjekk grønt, men han er ikkje full appgodkjenning.
2. Køyr att Bosruta med ekte sorteringshandlingar ved hage, trevirke og stein, og avslutt etter utporten. Test Elgopaten sin særinteraksjon samt race/is-/fjell- og minispel som ikkje er komplett spela.
3. Start frå konkret SafeHouse-jam og verifiser brems → slepp → ny revers, eventuelt set inn avgrensa berging på eit trygt punkt innan same tomt om det trengst. Kontroller både bil og hengar og at oppdrag ikkje går tapt.
4. Køyr fleire uavbroten kampanjeetappar med last og vanlege styringssignal. Kartgrafen og fysisk gjennomkøyring er separate testar. Academy-resultat frå ein testfixtur tel ikkje som faktisk bestått ryggjeprøve.
5. Reproduser og rett namn på brannbilhavariet; prøv den sekundære Bergingspatrulje-navigasjonen frå lagra/akseptert oppdrag særskilt. Publiseringsgodkjenninga ventar.

### Fullt kampanjeløp og sidetestar kan køyrast om att

- Kampanje: `CAMPAIGN_FAST=1 node tests/stress-campaign.mjs` (evt. `CAMPAIGN_START`/`CAMPAIGN_STOP` ved feilsøking; start frå første kapittel utan seed for å bevise progresjonen). PS5-maskinvare vart ikkje brukt.
- Lagring i faktisk Load Master: `CAMPAIGN_FAST=1 CAMPAIGN_SCOPE_ONLY=1 CAMPAIGN_EXPECT_SCOPE=christmas node tests/stress-campaign.mjs` på rettingsgreina; utan forventingsflagget kan testen brukast til baseline-repro.
- Sideoppdrag: `SIDE_MODE=audit node tests/stress-side-missions.mjs` for kampmodellane og trafikkhendingane. Sjå testfila for UI- og BIR-variantane.

Den regionale køyresuiten vart òg ferdig: alle fire bein passerte. I tillegg til Hamna → Båtslippet og Bilverkstaden → Postterminalen passerte Campingplassen → Bussterminalen og Høgda → Fossen. Det siste beinet målte 494,5 m samanhengande køyring med simulert standard-gamepad, stopp 6,2 m frå målet og hengaren kopla. Kvart bein starta med éi testplassering ved utgangspunktet; inga plassering eller berging undervegs. Dette er fire faktiske driftsetappar, ikkje heile kampanjeruta.

### Julekandidat 03: lagring og SafeHouse

- Rettinga for julelageret er teken inn i kandidaten som `4225907`. Den kombinerte kandidaten passerte både nettlesartesten av innebygde lagringsskript og den faktiske Load Master-runden: tre kolli lagt inn, tre gjenoppretta etter omlasting, fungerande godkjenning, rydda juleutkast og ny rekord i julelageret. Førehandsvisingslageret vart halde urørt. Dette er ikkje generell godkjenning av spelet.
- SafeHouse-repro på kandidat 02: front mot hindringa ved (-84, -252) gav 0,93 sekund fastindikator utan bergingsknapp. Med vanleg tastatur fungerte brems, slepp, ny revers. Køyretøyet rygga over 2 m laus, fastindikatoren gjekk til null, hengaren var framleis kopla. Ikkje grunnlag for å endra berginga på tomta på bakgrunn av akkurat denne situasjonen.
- Testkøa køyrer uavhengige scenario etter kvarandre utan innlagd ventetid og held fram etter feil. `CHROMIUM_PATH=/tmp/chromium bash tests/stress-queue.sh /tmp/gtanja-stress`. Ho loggar start/slutt og stoppar kvar hengande test etter tidsgrensa. Kontinuiteten føreset at testmaskina held seg på. Ingenting er publisert.

### Stresstest kl. 14.31–14.32, 4. desember (Oslo)

- **Bosruta fullført:** utviklingsgrein `71f14dd` (lokalt `d029102`, identisk Git-tre). Henta last på dei tre stoppestadene med testplassering. Brukte spelknappane ved stein, trevirke og hageavfall. Etter éi plassering før porten køyrde bilen ut med vanleg tastatur, bremsa til stopp og viste resultatkort. Fire steg og éi registrert oppdragsfullføring. Alle 37 vanlege sideoppdrag har dermed nådd belønning i nettlesaren på tvers av dei dokumenterte køyringane; dette betyr ikkje at alle mellomliggjande etappar er køyrde.
- **Academy 01 «Rett bak» fullført:** faktisk tastatur frå spelet sitt vanlege startpunkt, utan endring av posisjon, mål eller godkjenning. 15,98 m i revers, 0 m fram, 0 treff, om lag 1,9 cm att til senter då bilen stod stille. Spelet viste «Parkering godkjend» og returnerte til startmenyen. Den separate Blindside-meisterprøva er framleis ikkje køyrd gjennom utan testplassering.
- **Kontinuitet:** Den lokale maskina vart stoppa mellom vaktene. Etter ny oppstart tok Academy over i same sekund som Bosruta slutta, og trafikkprøva starta same sekund som Academy slutta. Ein [eigen GitHub-kø](https://github.com/tibraxTIMB/GtanjA/actions/runs/47344654321) starta på `2bda572` og held fram sjølv om den lokale maskina blir stoppa. Alle nettlesartestar står i éin jobb utan planlagt ventetid. Køa er avgrensa til julegreina, brukar standard Linux på offentleg repository, har berre lesetilgang og ingen publiseringssteg. Pågåande er ikkje det same som bestått.
- **Dynamiske trafikkoppdrag:** `SIDE_MODE=dynamic SIDE_ONLY=fire,tow,bus` køyrde «Campingbrannen» (3 steg) og «Bergingspatruljen» (2 steg), med synlege belønningar. Testen sette hendingane i gang og plasserte bilen ved stoppa. `bus` trefte ingen jobb-ID i denne køyringa, så vanleg busshavari får ikkje godkjent UI-dekning frå denne testen. Feil merking av brannbilen og den alternative telefonruta er framleis separate funn. Køyreetappane starta straks denne testen var ferdig.

### Julekandidat 04: kvalitetsløft og åtte minutt mellom køyringar

- Sju sentrale stoppstader i byen har skilt med høgare kontrast, større format og lesing frå begge sider. PimpMyTrailer-skiltet hentar òg rett del av teksturen. Inga endring i veggeometri eller kollisjonar.
- Bosruta, Den evige sofaen og Omkøyringa har nye innleiingar og eigne handlingstekstar for henting, byte, levering og sortering. Seks karakterar har fått i alt 18 replikkar med særpreg og lokale tips. Brannbilhavariet viser «Brannbil», medan vanleg busshavari framleis viser «Buss».
- Førre GitHub-kø på `2bda572` gav **6 av 8 grøne**. Ved Hagesenteret → BIR og Bilverkstaden → BIR køyrde testkontrollen samanhengande høvesvis 404,6 m og 390,6 m, med éi plassering i starten av kvar etappe. To andre etappar vart ikkje starta fordi testen brukte SafeHouse i staden for kartnamnet Tanja sin heimebase. BIR → Campingplassen enda om lag 72 m frå målet etter 240 sekund; årsaka er ikkje stadfesta som ein spelstopp. Kampanjetesten stoppa ved Gunnars BIR-steg fordi testoppsettet såg porttilstanden før mottaksvisinga var klar. Begge testoppsetta er justerte og skal testast om att.
- Frå 4. desember kl. 14.52: åtte minutt pause etter kvar nettlesarkøyring. GitHub og den lokale køa held fram ved feil, men ventar 480 sekund før neste test. GitHub-køa er avgrensa til julegreina og publiserer ingenting.

### Neste kvalitetspakke: Julekandidat 05 (klar for kø, ikkje nettlesargodkjend)

Frå kl. 15.44 er målet tre minutt mellom nettlesartestane. Kandidat 04 fullfører med sin gamle rytme; kandidat 05 ventar 180 sekund før første nettlesartest og mellom dei namngjevne testane. Køane overlappar ikkje.

- Ei vald byrute gjennom ein frivillig BIR-avstikkar viser først utporten. Det opphavlege bymålet kjem att når både bil og hengar har passert. Lokale mottak og sjølve portmålet blir rydda bort. Retta venstre/høgre-piler for lokale mål utanfor vegen.
- Bergingspatruljen si gjenopptaking viser Bilverkstaden som første stopp. Trafikkoppdrag som startar ved havariet, viser framleis sjølve havaristaden. Ei eiga nettlesarprøve kontrollerer den faktiske startknappen med testsett valt oppdrag.
- Nye nettlesarprøver: BIR-avstikkar med testplassering ved porten; Elgopaten sitt fyrste møte med testplassering av berre bilen og uten tildelt venskap; Blindside frå naturleg Academy-start med standard simulert gamepad, ikkje plassert ved målet.
- Modelltestar for navigasjon, BIR-port og oppdragsmål er køyrde separat. Nettlesartestane ventar tre minutt mellom køyringane frå kandidat 05. Verken main, Pages eller publisering blir endra.

### Verifisert resultat: Julekandidat 04

[GitHub Actions-kø 47348480389](https://github.com/tibraxTIMB/GtanjA/actions/runs/47348480389) enda 4. desember kl. 16.14.30 norsk tid. **7 av 8 testgrupper bestod.** Bosruta, rett rygging i Academy, NPC, berging ved heimebasen, oppstart/oppdrag, kampanje og kart/startmotor bestod.

- Kampanjen gjekk frå ny lagring til finalen: alle 20 kapittel, 74 oppdragssteg og 40/60 stjerner med medvite feil i svara. 292 handlingar i grensesnittet, 82 svarval, 2 lastgodkjenningar, 10 sorteringar og 2 utpasseringar gjennom BIR-port med kontrollane. Køyretøyet vart plassert ved oppdragsstader; nokre ryggjekriterium og sluttposen i Academy vart lagde til rette. Det er ikkje ei samanhengande fysisk køyrd kampanje.
- Kontinuerleg køyring i spelmotoren med simulert standardkontroll etter éi startplassering per etappe: Hagesenteret → BIR 402,0 m; BIR → heimebasen 515,7 m; heimebasen → Bilverkstaden 734,6 m; Bilverkstaden → BIR 389,7 m. Academy rett rygging: 16,0 m, ingen treff eller framdrift framover.
- BIR → Campingplassen stoppa på tidsgrensa for testen, 72,3 m frå målet. Hengaren var framleis kopla og berging var ikkje utløyst. Dette er ikkje stadfesta som ein sperra veg eller spelstopp. Neste: skil mellom testsjåfør, vegvising og fysisk framkomst ved den siste avkøyringa.
- [Kandidat 05](https://github.com/tibraxTIMB/GtanjA/actions/runs/47357078327) tok over etter 04. Rapporten over gjeld ikkje kandidat 05.

### Neste arbeid: avkøyring og ryggjesikt

- Ved den siste testen sin posisjon var bilens senter framleis på asfalten (2,67 m frå senter på ein 9,2 m brei veg). Den berekna stigninga var liten. Geometrimodellen finn samanhengande veg fram til Campingplassen sitt innkøyringspunkt; dette avklarar ikkje kollisjonar eller trafikk i nettlesaren.
- Inne ved Campingplassen stoppar veglina 18 m frå målet på tomta. Navigasjonen gir no ei retningspil og «Ta av frå vegen mot målet» når spelaren kjem til innkøyringa. Ingen endring i veg eller fysikk. Modelltest bestått; nettlesartest førebudd.
- Ryggjevisinga held neste oppdragsinstruks og alle kontrollar synlege, men skjuler valfrie oppdragsdetaljar under faktisk rygging og viser dei att når bilen stoppar. Modelltest bestått; nettlesartest førebudd.
- Vegtesten loggar no dei siste målepunkta, underlag, inndata og næraste hinder ved tidsgrensa. Ein tom testsetel for sideoppdrag kan ikkje få grønt resultat. Alle 20 bymål passerte modelltesten for tilkomst og plassering. Desse endringane er ikkje godkjende gjennom nettlesartest enno.

### Verifisert resultat: Julekandidat 05

[GitHub Actions-kø 47357078327](https://github.com/tibraxTIMB/GtanjA/actions/runs/47357078327) enda 4. desember kl. 16.54.27 norsk tid. **7 av 8 testgrupper bestod.** Tre minutt mellom dei åtte nettlesartestane er stadfesta i tidsloggen.

- BIR-avstikkaren held ved lag det valde bymålet til både bil og hengar er ute (testplassering ved porten). Ein faktisk startknapp sette aktiv Bergingspatrulje mot Bilverkstaden, med eit testsett havari og ei valt melding.
- Fyrstemøtet med Elgopaten vart utløyst, vist og lagra utan venskap eller køyreinvitasjon. Berre bilen vart plassert, 25 m frå det aktive dyret; posisjonen eller venskapet til dyret vart ikkje sett. NPC, Bosruta, kampanje og oppstart/oppdrag bestod.
- Simulert standardkontroll køyrde BIR → Campingplassen 781,4 m, BIR → heimebasen 515,3 m og heimebasen → Bilverkstaden 734,2 m, med eitt plassert startpunkt per etappe. Alle tre kom fram og stoppa; Campingplassen vart nådd utan den nye avkøyringspila.
- Blindside-testen kom ikkje til køyringa. Øvingsvalet lukkar verktøypanelet som ein del av nullstillinga; testen prøvde å trykke Prøve i skjult panel. Neste kø opnar panelet att med den synlege knappen og testar Blindside frå den vanlege startposen. Ikkje stadfesta at sjølve øvinga er feil.

### Verifisert resultat: Julekandidat 06

[GitHub Actions-kø 47371150260](https://github.com/tibraxTIMB/GtanjA/actions/runs/47371150260) enda 4. desember kl. 17.45.27 norsk tid. **8 av 9 grupper bestod.**

- Avkøyringspila dei siste 18 m var synleg i nettlesarprøva ved plassert bil. BIR → Campingplassen vart dessutan køyrd 782,7 m samanhengande frå éi startplassering med simulert standardkontroll, og bilen stoppa 5,3 m frå målet. Dei to andre vegbeina bestod på nytt.
- Ved rygging skjulte spelet berre dei valfrie detaljane, heldt neste instruks og kontrollane synlege og viste detaljane att ved stopp. Testen brukte ekte tastetrykk frå ei plassert startstilling.
- Blindside starta i vanleg meisterprøveposisjon og rygga 17,59 m med simulert gamepad, ingen treff eller køyring framover. Hengaren enda utanfor godkjend bås med 5,64° vinkelavvik mot 3° krav. Den geometriske referansen består same øving. Neste test avgrensar avvik frå testkontrollen ved overgangane og loggar faktisk rattvinkel og posisjon. Ingen endringar i spelefysikken eller krava.
- Den nye Load Master-prøva testar alle seks start/retur-flytar frå aktivitetstavla. 97 modellassert bestod; før denne køa var ikkje browserprøva køyrd. Dette er ikkje ein test av fullført rundepoeng i kvart minispel.

### Verifisert resultat: Julekandidat 07

[GitHub Actions-kø 47382473466](https://github.com/tibraxTIMB/GtanjA/actions/runs/47382473466) enda 4. desember kl. 18.46.34 norsk tid. **10 av 10 testgrupper bestod.**

- Blindside bestod frå den vanlege meisterprøvestarten med simulert standardkontroll. 17,60 m rygging, ingen treff eller køyring framover, hengar heilt i båsen, 4,15 cm sideavvik og 0,92° vinkelavvik. Ingen endring i fysikk eller toleransar.
- Alle seks Lastmeister-minispel starta frå aktivitetstavla og returnerte til same posisjon, med Tanja kopla. Dette viser start og retur, ikkje fullført last eller rekord i kvart minispel.
- Alle tre vegbeina bestod igjen, inkludert 781,4 m samanhengande frå BIR til Campingplassen etter éi startplassering. Kampanjen gjekk til finalen med testplassering og tilrettelagd Academy-sluttpose. Dei andre regresjonsprøvene bestod.
- Neste kontroll: Blindside køyrd under Tommy sitt faktiske kampanjesteg og overført tilbake til same oppdrag; namnsett PDF via faktisk eksamensresultat, med dei andre øvingane førehandsmerkte for testen; fyrste naturleg starta bygdehending med testplassering ved oppdragsstopp. Ingen av desse tre var ferdig verifiserte i 07.

### Verifisert resultat: Julekandidat 08

[GitHub Actions-kø 47393114197](https://github.com/tibraxTIMB/GtanjA/actions/runs/47393114197) enda 4. desember kl. 19.23.27 norsk tid. **5 av 5 testgrupper bestod.**

- Tommy sin Blindside vart bestått i kampanjen frå vanleg prøvestart, med simulert standardkontroll: 17,60 m bakover, null treff, 3,45 cm sideavvik og 0,76° vinkelavvik. Spelet kom tilbake til same oppdrag og kampanjen nådde kapittel 20. Resten av kampanjen hadde plasserte stopp; det var ikkje ei fysisk køyrd gjennomspeling av alle etappane.
- Fyrste bygdefestival starta av seg sjølv. Start, lasting, levering og resultat gjekk gjennom dei synlege knappane med plassert bil ved stopp. Byhendinga vart frigjeven og spelet heldt fram etter resultatet.
- Diploma var låst før Blindside, vart låst opp etter godkjend køyring og lasta ned som gyldig PDF med valt namn. Dei andre øvingsresultata var sette på førehand i denne prøva.
- Kart/BIR/avkøyring og oppstart/oppdrag bestod igjen. Neste kontroll: ei heil Byisen-runde med simulert standardkontroll og éi startplassering. Modellkøyringa passerte ni portar og 228,1 m utan treff; faktisk nettlesarprøve står att.

### Verifisert resultat: Julekandidat 09

[GitHub Actions-kø 47398518838](https://github.com/tibraxTIMB/GtanjA/actions/runs/47398518838) enda 4. desember kl. 19.45.52 norsk tid. **3 av 3 testgrupper bestod.**

- Byisen: 228,7 meter samanhengande på is, ni av ni kontrollpunkt, ingen treff, hengaren kopla og bilen stoppa heilt. Éi startplassering ved inngangen. Køyringa nytta simulert standardkontroll; opning og resultat vart valde med knappar i grensesnittet. Det er ikkje ein test av heile flyten med berre kontrollar eller av fysisk maskinvare.
- Berging ved heimebasen og ryggjevisinga bestod. Oppstart og oppdragsregresjon bestod.
- Neste kontroll: Xbox-/PlayStation-tilpassa knappehint og trygg pause sjølv når ein reservekontroll er tilkopla og held gass. Modelltesten bestod før denne køa. Lastmeister med berre kontrollar er ikkje verifisert.

### Verifisert resultat: Julekandidat 10

[GitHub Actions-kø 47404326317](https://github.com/tibraxTIMB/GtanjA/actions/runs/47404326317) enda 4. desember kl. 20.23.39 norsk tid. **4 av 4 nettlesargrupper bestod.**

- Xbox A opna frå tittelskjermen utan mus eller tastatur. Under køyring stansa spelet og opna pause ved fråkopling, trass i at ein DualSense-reserve heldt gassen inne. PlayStation-hint og sirkel for å gå tilbake verka. Gass blei først aktiv etter at avtrekkjaren vart sleppt. Kontrollarane var simulerte via standard Gamepad API; fysisk utstyr er ikkje testa.
- Ny Byisen-runde på 228,4 meter, alle ni portar, null treff, Tanja kopla. Berging, ryggje-HUD, oppstart og oppdrag bestod igjen.

### Delvis verifisert: Julekandidat 11

- Lastmeister lyttar til same aktive kontrollar som hovudspelet. Retningsknapp går mellom synlege val. X/firkant opnar oversikta med lastkonturar og ein peikar som flyttar seg 5 cm om gongen; skulderknapp vel kolli, øvre knapp snur, stadfest plasserer eller vel festepunkt.
- Lastmodellen godkjende sju kolli i TanjaTetris utan plasseringshjelp. Den nye nettlesarprøva går frå startmeny via aktivitetstavla, brukar sju reelle plasseringar, felles stropp og godkjenning, og sjekkar retur til uendra posisjon. Sjå resultatet for kandidat 11 nedanfor.

[GitHub Actions-kø 47409342393](https://github.com/tibraxTIMB/GtanjA/actions/runs/47409342393) enda 4. desember kl. 20.51.04 norsk tid. **2 av 3 nettlesargrupper bestod formelt.** Alle sju kolli vart plasserte og sikra med berre simulert Xbox-kontrollar, med 965 poeng i øving. Spelet viste «OPPDRAG FULLFØRT · ØVING». Testen stoppa fordi han venta ei anna kapitalisering, før han rakk å stadfesta returplasseringa. Trygg fråkopling under køyring, oppstart og oppdragsregresjon bestod.

### Verifisert resultat: Julekandidat 12

- Har retest av heile TanjaTetris, inklusive retur til uendra posisjon; testen tek høgd for vising med store bokstavar.
- Ny pause stansar klokka i ein aktiv tidsrunde ved fråkopling. Klokka held fram først etter eiga stadfesting, ikkje ved attkopling med A inne. Modellen og nettlesartesten bestod.
- Berit sin jobb: tre verkelege ombrukskassar, 75 kg. Workshop med simulert kontrollar, ordinær kampanjeflyt med plasserte stopp, og vidare til BIR. Lastmodellen og nettlesartesten bestod.

[GitHub Actions-kø 47413965747](https://github.com/tibraxTIMB/GtanjA/actions/runs/47413965747) enda 4. desember kl. 21.20.20 norsk tid, **4 av 4 nettlesargrupper bestod.** TanjaTetris gav 965 poeng med berre simulert Xbox-kontrollar og returnerte til same posisjon med Tanja kopla. I tidsmodus stod klokka stille gjennom fråkopling og attkopling med A halde; eit nytt trykk starta klokka igjen. Berit-kapittelet enda med 3 av 3 steg, 2 stjerner, 3 sorterte kolli og éin aktivt køyrd BIR-utgang. Dei tre kassane på 75 kg vart pakka med kontrollar i verkstaden, men bilen vart plassert ved stopp og dei andre vala brukte knappar i grensesnittet. Oppstart og oppdrag bestod igjen.

### Verifisert resultat: Julekandidat 13

- Når spelaren brukar mus, tastatur eller berøring i verkstaden, ventar kontrollhintet på eit nytt kontrollartrykk. Ein allereie halden retningsknapp skal ikkje ta over igjen ved automatisk repetisjon. [Alle tre nettlesargruppene bestod](https://github.com/tibraxTIMB/GtanjA/actions/runs/47419173380) (slutt 21.46.36 norsk tid). Mus, tastatur, berøring frå Playwright og simulert kontrollar verka etter kvarandre i same økt. Halden retningsknapp tok ikkje over etter mus. Ny X opna lastpeikaren, tidsstopp ved fråkopling bestod igjen, og oppstart og oppdrag bestod.

### Verifisert resultat: Julekandidat 14

- View/Create/SHARE opnar dei eksisterande BTAU-verktøya når bilen står. Kontrollarspelarar kan returnera frå same panel. Nettlesaren prøver Rett bak frå tittelen til godkjenning og tilbake, utan mus eller plasserte bilar. Blindside og oppstart går som regresjon. Fysikken er uendra.

[Alle tre nettlesargruppene bestod](https://github.com/tibraxTIMB/GtanjA/actions/runs/47424419425) (slutt 22.17.15 norsk tid). I «Rett bak» gjekk heile flyten frå tittelen tilbake til tittelen med berre simulert Xbox: 15,80 m rygging frå vanleg øvingsstart, 0 treff, fullt stopp i båsen og inga flytting av bilen. Blindside bestod med 17,60 m rygging, 0 treff, 0,50 cm sideavvik og 0,10° vinkelavvik. Der vart menyen betent med mus og det vart køyrt med ein simulert standardkontrollar frå vanleg prøvestart. Oppstart og oppdrag bestod, med berøring i den eksisterande landskapsprøva.

### Resultat: Julekandidat 15

- Ny nettlesartest med simulert DualSense går frå tittelen via TanjaPhone og bykart til ei BIR-rute, køyrer utan plassert bil, sjekkar at telefonen ikkje opnar seg i fart, og opnar han att etter stopp utan å mista ruta. BTAU og oppstart blir regresjonstesta. Dette er ikkje ei utgjeving.

[To av tre nettlesargrupper bestod](https://github.com/tibraxTIMB/GtanjA/actions/runs/47429150696) (slutt 22.43.00 norsk tid). DualSense opna TanjaPhone og kart; testen fann «Utsikta» der han venta «BIR», før køyrebeinet. Linja talde planlagde trykk, men sjekka ikkje vald stad etter kvart trykk. Ein ny run testar eitt innlest trykk om gongen og kontrollerer kvart steg. BTAU, oppstart og oppdrag bestod igjen.

### Sluttkontroll: mobil og bykart

- Prøver BIR-rute, køyring og telefonlås på nytt, og legg til rotasjon i emulert mobilnettlesar med kartet ope og deretter under gassberøring. Avbroten berøring skal sleppa gassen. Inga publisering.

[To av tre nettlesargrupper bestod](https://github.com/tibraxTIMB/GtanjA/actions/runs/47433897556) (slutt 23.14.05 norsk tid). Simulert DualSense valde BIR i ni kontrollerte steg, fekk ei rute på 533,65 m, og køyrde 3,86 m. Telefonen opna ikkje i fart, opna etter stopp og bevarte ruta. Mobiltesten stoppa i Playwright fordi han prøvde å endra storleiken på det ytre Chromium-vindauget i fullskjerm. Denne loggen påviser ikkje ein mobilfeil i spelet. Oppstart og oppdrag bestod igjen.

### Sluttkontroll: skjermrotasjon og første tur til BIR

- Gjentek mobiltesten med emulert skjermorientering, uavhengig av storleiken på Chromium-vindauget. Ny samanhengande prøve frå vanleg SafeHouse-start fram til første kampanjeoppdrag ved BIR, med eit simulert styresignal men utan å plassere bilen. Begge står til nettlesarverifisering. Inga publisering.

[Alle tre nettlesargruppene bestod](https://github.com/tibraxTIMB/GtanjA/actions/runs/47438796121) (slutt 23.49.01 norsk tid). Tanja var kopla etter rotasjon og avbroten berøring, og gassen var null etter avbrotet. Kartet heldt seg ope ved rotasjon utan å flytta bilen, og ny berøring gav gass igjen. Dette var emulert nettlesar 393×852 / 852×393. Frå vanleg SafeHouse-start køyrde det simulerte styresignalet 523,64 meter samanhengande fram til første BIR-oppdrag. Bilen stod 6,16 meter frå rutemålet, Tanja heldt seg kopla, og Sorteringsdebut opna frå kampanjekortet. Inga testplassering. Oppstart og oppdragsregresjon bestod igjen.

### Sluttkontroll: TV-hint og framkomst

- Større kontrollhint (16–23 mot 11 CSS-pikslar), mørk bakplate og trygg marg i store 16:9-visingar. Nettlesaren testar 1280×720 og same DualSense-løype. Det er ikkje ei fysisk TV-prøve.
- Ny negativ test med tre, autovern, vatn og bratt veg, og berging med aktivt oppdrag. Desse har plasserte startposisjonar for å gjera situasjonane reproduserbare.

[Alle tre testgrupper fekk godkjend status](https://github.com/tibraxTIMB/GtanjA/actions/runs/47443179569) (slutt 00.18.07 norsk tid, 5. desember). I 1280×720 var kontrollhintet 16 px med mørk bakplate, 24 px frå venstre, 20 px frå botnen, utanfor sentrum. Simulert DualSense bestod telefon/kart igjen. Ved plasserte startar kom bilen forbi tre og bratt terreng, vasskanten stansa vidare køyring (95 grensekontaktar), vogntoget rygga seg laus ved SafeHouse, og telefonberging flytta det 18,63 m utan å mista aktivt oppdrag. Éin oppdragsprøve brukte opp tidsbudsjettet, men oppdrag og vogntog heldt seg gyldige; han dokumenterer ikkje ei verifisert frigjering. Autovernprøva mangla gyldig testplassering og vart ikkje køyrd. Oppstart og oppdrag bestod.

### Sluttkontroll: første tur til ombrukslasset

- Utvidar den samanhengande turen frå SafeHouse til BIR med den faktiske sorteringssamtalen og vidare køyring til Ombruksbutikken utan plassert bil. Kontroll etterpå gjennomgår kampanjen med plasserte stopp, og oppstart og oppdrag. Ingenting blir publisert.


## Sluttkontroll: samanhengande køyring til første kapittel

- [Køyring 47447140073](https://github.com/tibraxTIMB/GtanjA/actions/runs/47447140073), `972fc80`: 523,09 m frå naturleg start til BIR utan posisjonsfikstur; stoppa 5,79 m frå rutemålet med Tanja kopla. Opna Sorteringsdebut.
- Den vidare testa stoppa då Playwright ikkje kunne sjå oppdragsknappen etter introen. Det er enno ikkje avklart om det kjem av speltilstand, plassering eller layout. Ingen sorteringsquiz eller køyring vidare til butikken er verifisert i denne køyringa. Kampanjeregresjonen med plasserte stopp og oppstarts-/oppdragsregresjonen bestod (2 av 3 grupper).
- Neste prøve loggar speltilstand og layout ved eventuelt nytt stopp, utan å tvinge klikk. Uavhengig prøve nyttar ein ekte brustolpe til å teste kollisjon og revers med hengaren kopla. Bilen får ei plassert startpose berre i brustolpetesten.


## Sluttkontroll: stadfesta BIR-kollisjon i skjermbiletet, ikkje i fysikken

- [Køyring 47450518298](https://github.com/tibraxTIMB/GtanjA/actions/runs/47450518298), `1a9c90e`: 523,62 m samanhengande med simulert pad, stoppa 5,86 m frå BIR, vogntog kopla. Quizen var klar og knappen aktiv, men Håkon-panelet valde avgiftsfokus, som gav heile oppdragspanelet `display:none` på 690×400. Ikkje ei parkeringsgrense eller pausefeil.
- Trebrua: testplassering fann ein ekte rekkverksstolpe, men vasskantsperra slo inn før bilen rørte på seg (31 ved første stopp, 561 totalt i forsøket; 0 treff). Det beviser ikkje kollisjon med rekkverket eller at ein bil kan bli fast der frå ordinær køyring. Ny test forkastar posar der karosseri eller hengar treff vasskantsperra før forventa rekkverkskontakt eller på ryggevegen.
- Kampanjeregresjonen med plasserte stopp og oppstart/oppdrag bestod (2 av 4 nettlesargrupper). BIR-rettinga er i eigen nettlesartest, og inga juleutgjeving er publisert.

- Vegmodellen gjenoppbygde 84 stolpar frå den faktiske geometrien. Han forkasta den opphavlege våte startvinkelen, men fann 543 tørre retningar gjennom den venta kontaktsona. Dette er ein forhandskontroll av testoppsettet, ikkje ein nettlesar- eller spelepass.


## Sluttkontroll: BIR-quiz og første oppdragstur verifiserte

- [Køyring 47454709010](https://github.com/tibraxTIMB/GtanjA/actions/runs/47454709010), `d353e72`: 3/3 nettlesargrupper bestod. Håkon-praten var klikkbar før oppdraget. Same parkerte vogntog opna sorteringsquizen med eit vanleg klikk då kampanjehandlinga var klar; alle tre legitime svar vart godkjende.
- Naturleg SafeHouse-start → BIR 524,18 m, deretter BIR → Ombruksbutikken 726,18 m, 1 250,35 m totalt etter urunda måling. Stod 6,36 m frå siste mål og opna Load Master for ombrukslasset. Tanja var kopla og det var inga flytting av vogntoget med testverktøy. Simulert standardkontroll køyrde, Playwright klikka i dei synlege menyane.
- Fyrste kapittel er ikkje køyrt ferdig i denne prøva: den faktiske pakkinga, returen til BIR, lossinga, portutgangen og seremonien står att i ei samanhengande rute. Regresjon av alle 20 kapittel med plasserte stopp og oppstarts-/oppdragsregresjonen bestod.


## Sluttkontroll: brurekkverk og revers

- [Køyring 47458480210](https://github.com/tibraxTIMB/GtanjA/actions/runs/47458480210), `42d2081`: 4/4 nettlesargrupper bestod (02.24.20 norsk tid).
- Etter éi testplassering køyrde bilen 1,77 m fram til fysisk kontakt med brurekkverket. Ingen inngrep frå vasskantsperra. Vogntoget rygga seg 2,09 m lenger frå stolpen med Tanja kopla, utan bergingsknapp eller posisjonsflytting. Dette er eit avgrensa stresscenario, ikkje ein test av alle rekkverk eller test av å vere fast over lengre tid.
- BIR-rettinga og samanhengande tilkomst til lasteverkstaden bestod på nytt (523,76 + 728,90 m). Full kampanjeregresjon med plasserte stopp og oppstartsregresjon bestod. Neste prøve held fram med faktisk pakking, sikring og køyring attende med last.


## Sluttkontroll: ombrukslasset er godkjent, køyrereturen står att

- [Køyring 47461904213](https://github.com/tibraxTIMB/GtanjA/actions/runs/47461904213), `5110145`: 2/3. SafeHouse–BIR 524,59 m og BIR–Ombruksbutikken 728,24 m. Quizen og den synlege oppdragsknappen bestod. Tre kolli vart plasserte og sikra med simulert standardkontroll; 75 kg og same parkerte vogntog attende frå Load Master, utan posisjonsfikstur.
- Ruta til BIR vart rekna ut til 720,84 m, men testbilen stod i ro då testkontrollen vart bytt etter verkstaden. Testloggen viste syntetisk gass, men målte ikkje det faktiske gasspådraget eller kontrollsperra. Inga køyring tilbake, og ikkje enno påvist ein speldefekt ved fysiske kontrollar. Neste test held styring og pedalar nøytrale til spelet stadfestar klar kontroll og loggar fokus, meny, reell gass og framdrift.
- Kampanje med plasserte stopp og oppstart/oppdrag bestod. Ingen endring i publisering.


## Sluttkontroll: årsaka til testkontrollstoppen

- [Køyring 47464790632](https://github.com/tibraxTIMB/GtanjA/actions/runs/47464790632), `3c12c77`: 2/3. Første ombrukslass vart pakka og godkjent med simulert kontroll igjen. Etterpå viste diagnosen at spelet var på pause i innstillingane, med nøytral kontroll og null påført gass.
- Testen bytte frå ID-en som verkstaden brukte, til eit anna kontrollnamn ved same Gamepad API-indeks. Spelet tolka det som fråkopling og sette korrekt på pause. Neste test beheld same kontrollidentitet i by og verkstad og krev ordinær nøytral sperre før ny gass. Ingen spelendring for denne testsituasjonen.
- Regresjon med plasserte kampanjestopp og oppstart bestod. Returen er enno ikkje køyrd fullført.


## Sluttkontroll: same kontroll og fullført retur med last

- [Køyring 47467823855](https://github.com/tibraxTIMB/GtanjA/actions/runs/47467823855), `d9858fc`: 3/3, slutt 03.51.01 norsk tid. Same simulerte Xbox-identitet heldt fram frå by til verkstad og ut att. Ingen pause, nøytral sperre sleppte som venta. Ingen spelkode endra for testbytet.
- 524,00 m frå naturleg start til BIR, quiz, 727,46 m til Ombruksbutikken, pakka og sikra tre kolli (75 kg), og køyrde 724,57 m med same last tilbake til BIR. Om lag 1,976 km totalt, ingen posisjonsfikstur. Stod 5,35 m frå rutemålet, Tanja kopla, tre kolli framleis sikra, kapittelsteget for lossing aktivt. Vanlege klikk i delar av UI, simulert pad for faktisk køyring/pakking. Innport og lossing ikkje del av denne prøva.
- Full kampanjeregresjon med plasserte stopp og oppstarts-/oppdragsregresjon bestod.


## Sluttkontroll: nettlesarbudsjett på lang etappe

- [Køyring 47470899877](https://github.com/tibraxTIMB/GtanjA/actions/runs/47470899877), `046b778`, 2/3. BIR-quiz bestod etter 523,75 m. Den allereie verifiserte etappen frå BIR til Ombruksbutikken brukte meir tid på denne køyraren. Ved 250 s-grensa var vogntoget framleis i rørsle ved 7,47 m/s, hadde køyrt 606,64 m, Tanja var kopla, og `stuck=0`. Det var testen som stoppa, ikkje spelet. Køyringa nådde ikkje dette forsøket sin innport eller første sortering.
- Første scenario får ein romslegare tidsfrist per vegstrekk utan å endre spel, framdriftskrav eller posisjonskrav. Kampanje med plasserte stopp og oppstart bestod. Ingen publisering.


## Sluttkontroll: faktisk innport og fyrste mottak

- [Køyring 47473612682](https://github.com/tibraxTIMB/GtanjA/actions/runs/47473612682), `05c986d`: 3/3, slutt 04.53.26 norsk tid. Om lag 1 976,55 m frå naturleg start via BIR og pakking, til lastreturen. Det same vogntoget køyrde deretter 31,04 m og både bil og hengar kryssa den faktiske BIR-porten utan testplassering.
- Frå innporten køyrde vogntoget 127,54 m etter ruta til Gjenbruksbua, stoppa 1,90 m frå rutemålet og leverte rett kolli med eit vanleg klikk. To kolli igjen. Totalt om lag 2,135 km. Bilen hadde lett kontakt med vegkantobjekt ved mottaket, men ingen fastkøyring og hengaren var kopla. Dei to siste kollia, utporten og fullføringsseremonien er til neste prøve.
- Kampanje med plasserte stopp og oppstarts-/oppdragsregresjonen bestod. Denne køyringa brukte ordinær rendering, ikkje reserve med redusert biletfrekvens.


## Sluttkontroll: tre kolli sorterte i samanhengande kampanje

- [Køyring 47476295304](https://github.com/tibraxTIMB/GtanjA/actions/runs/47476295304), `a661a10`: første scenario leverte alle tre kolli ved Gjenbruksbua etter ordinær køyring, pakking og innport (2,133 km, utan å endra startposisjonen). Den aktive lastemengda gjekk 3→2→1→0 via synlege UI-knappar. Innport og korrekt quiz bestod på nytt.
- Spelet kan godkjenna leveringa automatisk. Testen prøvde å klikka «Fullfør levering» då knappen var i ferd med å forsvinna, og kom ikkje til utporten. Neste prøve ventar fyrst på utgangsruta, og klikkar berre dersom manuell godkjenning framleis krevst. Ingen endring i spelekoden.
- Kampanjeregresjon med plasserte stopp og oppstart/oppdrag bestod (2/3 testgrupper totalt).


## Sluttkontroll: automatisk godkjenning og køyring mot utporten

- [Køyring 47478990401](https://github.com/tibraxTIMB/GtanjA/actions/runs/47478990401), `133df3d`: alle tre kolli leverte på nytt, og den automatiske godkjenninga viste ruta «BIR · Utgang» utan ekstra klikk. Køyrde 238,69 m rundt anlegget på utgangsruta. Ved 100 s-fristen køyrde vogntoget normalt i 3,84 m/s, 37,38 m frå rutemålet, med Tanja kopla og ingen fastkøyring. Portkryssinga og seremonien er framleis ikkje verifiserte frå den naturlege SafeHouse-starten i same økt. Ny tidsfrist på 180 s for utgangen; fysikk og spel er uendra.
- Kampanje med plasserte stopp og oppstart/oppdrag bestod (2/3).

## Sorteringsdebut frå SafeHouse til ferdig kapittel (5. desember)

Nettlesarprøva av [9f99f1b](https://github.com/tibraxTIMB/GtanjA/actions/runs/47481477415) gjekk frå naturleg SafeHouse-start til ferdig Sorteringsdebut utan testplassering: 523,69 m til BIR, 727,32 m til Ombruksbutikken, 724,42 m tilbake med tre sikra kolli (75 kg), 30,57 m gjennom innporten, 128,00 m til Gjenbruksbua og 274,57 m gjennom utporten. Alle tre kollia vart leverte med vanlege UI-klikk, og leveringa vart godkjend automatisk. Bil og hengar kryssa utporten (`exits=1`). Resultat for Sorteringsdebut vart vist; «Køyr vidare» lukka det, med tom last, inga aktiv oppgåve og Tanja framleis kopla. Totalt 2,409 km, køyrt med simulert standardkontroll. Alle tre nettlesargruppene bestod. Dette gjeld kapittel 1; neste kapittel, resten av vegen og fysisk kontroll er ikkje dekte i denne prøva.

## Gjenbruksbua: stopprøve før andre kapittel (5. desember)

- [Køyring 47484154721](https://github.com/tibraxTIMB/GtanjA/actions/runs/47484154721), `9465159`: quiz, lasteverkstad, 75 kg og innport bestod igjen. Etter 124,20 m mot Gjenbruksbua stod vogntoget på asfalt 4,25 m frå kartmålet med gasspådrag, kopla hengar, gjentekne små kontaktar og `stuck=8`. Ingen gate- eller vasskantsperre i den logga posen. Dette var ikkje berre for kort testfrist. Køyringa kom ikkje til lossing, utport eller kapittel 2. Plassert kampanje og oppstart bestod (2 av 3 nettlesargrupper).
- Stopp for levering skal liggja i mottaksfeltet; kartpunktet er ikkje eit krav i spelet. Neste test slepper gassen når bilen er innanfor det faktiske mottaksfeltet, krev stillstand og brukar framleis synleg sorteringsknapp. Ingen spel- eller kollisjonsendring er gjord for dette funnet. Særskild prøve bør framleis kartleggja kva som rørte hengaren og om det er lett å ryggja fri.

## Samanhengande overgang til Hagebonanza (5. desember)

I [køyring 47486836964](https://github.com/tibraxTIMB/GtanjA/actions/runs/47486836964) (`4cd07c7`) bestod alle tre nettlesargruppene. Frå ordinær SafeHouse-start vart heile Sorteringsdebut fullført og vogntoget køyrt 409,99 m vidare til Hagesenteret (om lag 2,816 km totalt, inga testplassering). Oppdragstavla peika på Kvist-Kari, den valde kartvegen fungerte, og Hagebonanza opna 5,63 m frå målet med Tanja kopla. Oppdraget vart ikkje gjennomført. Berit si eiga sluttreplikk vart verifisert i den samanhengande køyringa; Berit og Kari sine eigne replikkar bestod òg i kampanjeregresjonen med plasserte stopp. Modelltest bestod for eldre lagring og lagring/lesing av replikkane. Ved Gjenbruksbua stoppa vogntoget i det faktiske mottaksfeltet med gassen sleppt og `stuck=0`; alle tre kolli vart leverte. Dette gjer ikkje den tidlegare kollisjonen ferdig undersøkt.

## Hagebonanza: den rette lasteverkstaden opna (5. desember)

I [køyring 47489292514](https://github.com/tibraxTIMB/GtanjA/actions/runs/47489292514) (`2a08358`) bestod 3 av 3 nettlesargrupper. Frå naturleg SafeHouse-start fullførte vogntoget Sorteringsdebut og køyrde 408,18 m vidare til Hagesenteret. Hagebonanza vart starta med ein vanleg knapp frå oppdragsintroen. Spelet opna den rette lasteverkstaden (`garden`) i oppdragsmodus, med Tanja kopla og 0 m endring i posisjon. Om lag 2,818 km totalt med simulert standardkontroll, utan testplassering. Lasting av hageavfallet og resten av Hagebonanza vart ikkje køyrt i denne prøva.

## Hagebonanza: 123 kg, heimtur og quiz (5. desember)

I [køyring 47491785630](https://github.com/tibraxTIMB/GtanjA/actions/runs/47491785630) (`d0b8f0e`) bestod alle tre nettlesargruppene. Sorteringsdebut vart fullført igjen. Etter 411,19 m vidare til Hagesenteret vart dei fire kollia til Hagebonanza (123 kg) lagde på planet og sikra med felles stropp og nett via simulert Xbox. Spelet godtok lasta utan posisjonsendring. Same kontrollar gjekk tilbake til køyring utan pause eller hengjande gass, og vogntoget køyrde 141,41 m heim. Alle tre svara i tryggleiksquizen gjekk gjennom. BIR vart neste rutemål med dei fire kollia framleis om bord. Om lag 2,964 km frå ordinær SafeHouse-start, utan testplassering. Turen til BIR med hageavfallet, dei to mottaka og fullføringa står att.

## Dei to første kapitla fullførte utan testplassering (5. desember)

I [køyring 47494389401](https://github.com/tibraxTIMB/GtanjA/actions/runs/47494389401) (`55eebb`) bestod alle tre nettlesargruppene. Sorteringsdebut og Hagebonanza vart fullførte i éi økt frå vanleg SafeHouse-start, 3,913 km utan testplassering. Første kapittel: all ordinær last og godkjenning, begge portkryssingar og Berit si avslutning. Hagebonanza: fire kolli/123 kg pakka og sikra med simulert Xbox, 141,45 m heim og full tryggleiksquiz. Deretter 527,13 m lasta køyring til BIR, 31,21 m inn porten, 256,23 m til Stein (to jordsekkar) og 73,24 m til Hageavfall (kvist og lauv), med ordinære klikk for alle leveringane. Køyrde 68,92 m gjennom utporten med både bil og hengar, fekk Kari si eiga avslutning, og «Køyr vidare» lét riggen vere kopla, tom og utan aktivt oppdrag. Ingen fysisk kontroll er testa.

## Per-prøva nådde utporten, ikkje Bensinstasjonen (5. desember)

- [Køyring 47497538317](https://github.com/tibraxTIMB/GtanjA/actions/runs/47497538317), `23d9bcc`, 2 av 3 grupper bestod. Quiz, 75 kg pakka/sikra last, BIR-innport og alle tre ombrukskollia bestod utan testplassering. Vogntoget køyrde 272,74 m langs utgangsruta og begge var utanfor porten (`exits=1`). Ved 180 s-testfristen køyrde det framleis 1,65 m/s, med 4,53 m att til rutemålet, ingen fastkøyring og Tanja kopla. Testen rakk ikkje å stansa og opna resultatet. Hagebonanza og Per vart ikkje nådde i denne runden. Det opphevar ikkje den tidlegare samanhengande fullføringa av dei første to kapitla.
- Testen får 235 s til å nå normal trygg stopp, og godtek at den ordinære resultatruta stansar testen etter portkryssinga. Fristendring og resultatvilkår er berre testkode. Spel og køyrefysikk er uendra for dette funnet.

## Lokal frigjering og lagring etter Hagebonanza (5. desember)

[Køyring 47500598607](https://github.com/tibraxTIMB/GtanjA/actions/runs/47500598607), `815cdf5`: 4 av 4 nettlesargrupper bestod.

- SafeHouse: etter éi testplassering køyrde testen inn i den kjende hindringa med ordinær inngang. Den synlege «Manøvrer laus»-knappen frigjorde vogntoget lokalt. Bilen flytta seg 2,88 m, Tanja blei verande kopla, og fastkøyringsteljaren gjekk til null. Dette verifiserer ikkje alle moglege fastkøyringsstader.
- Frå naturleg SafeHouse-start fullførte Sorteringsdebut og Hagebonanza i same økt på nytt, utan testplassering, med simulert Xbox og vanlege klikk. Etter ei faktisk sideomlasting og «Køyr vidare» kom bilen att på same parkering (0 m avvik) med tom, kopla hengar. «Grillrista som forsvann» var framleis tilgjengeleg. Per vart ikkje oppsøkt i denne prøva.
- Den breie kampanjeprøva bestod med plasserte stopp; oppstart og oppdragsregresjon bestod. Fysisk maskinvare er ikkje testa.

## Per frå vanleg SafeHouse og fri ryggjesikt i BTau (5. desember)

- [Køyring 47504785391](https://github.com/tibraxTIMB/GtanjA/actions/runs/47504785391), `87815a4`, 4/4 grupper bestod. Per-prøva førehandssette dei to første kapitla som fullførte i ei isolert lagring. Frå vanleg SafeHouse-start køyrde spelet 506,09 m til Bensinstasjonen med simulert Xbox, inga posisjonsplassering, og stoppa 6,16 m frå målet med Tanja kopla. «Grillrista som forsvann» opna, eitt medvite feilval sperra ikkje samtalen, og dei korrekte vala gav ruta til Ombruksbutikken. Lasting og resten av Per-kapittelet vart ikkje testa. SafeHouse-frigjering med plassert start, brei kampanje med plasserte stopp og oppstarts-/oppdragsregresjon bestod på nytt.
- Lokal Chromium-prøve av [BTau-rettinga](https://github.com/tibraxTIMB/GtanjA/commit/d6a8c3d1fb379fd6c4196b7214f298f96553dce6): Tekstboksen dekte parkeringsbåsen i utvendig vising ved 852×393. Panelet ligg no til venstre, straks under logoen, og viser høgst eitt råd om gongen når verktøya er lukka. Prøva opna kamera og rettleiing med simulert berøring og verifiserte at verktøy, retur og rattnullstilling er tilgjengelege ved 568×320, 640×360, 852×393 og 1280×720. Deretter fullførte vanleg tastatur «Rett bak» frå naturleg prøvestart: 16,00 m, null treff, parkert med 0 i fart og retur til startmenyen. Ingen fysisk mobil testa. Ståande format og førarplassreglane vart ikkje endra.

## Frå ny start til Per i éi økt (5. desember)

- [Køyring 47507139950](https://github.com/tibraxTIMB/GtanjA/actions/runs/47507139950), `aee10e9`: 4/5 nettlesargrupper bestod. Sorteringsdebut og Hagebonanza vart fullførte frå vanleg SafeHouse-start, deretter 170,81 m vidare til Bensinstasjonen i same økt. Om lag 4,08 km totalt utan posisjonsplassering eller førehandssett framdrift, med simulert Xbox og vanlege klikk. Vogntoget stoppa kopla 5,17 m frå målet. Per si samtale kom vidare etter eitt medvite feilval, og ruta til Ombruksbutikken opna. Grillrista vart enno ikkje henta eller returnert i denne økta.
- SafeHouse-frigjering, kampanjeregresjon med plasserte stopp og oppstart/oppdrag bestod. BTau-panelet var til venstre ved 852×393; neste skjermstorleik vart stoppa av Chromium fordi Playwright prøvde å endra det ytre vindauget i fullskjerm. Ikkje ei påvist spelregresjon. Den lokale firestorleiksprøva står ved lag. Neste CI-prøve endrar storleiken på den emulerte sida, ikkje det ytre vindauget.

## Grillrista levert til Per og breibiletet verifisert (5. desember)

- [Køyring 47512167798](https://github.com/tibraxTIMB/GtanjA/actions/runs/47512167798), `1b41d88`: 5/5 grupper bestod. To tidlegare kapittel førehandssette som fullførte, elles naturleg SafeHouse-start og inga posisjonsplassering. Med simulert Xbox køyrde vogntoget 506,61 m til Per, 576,84 m til Ombruksbutikken og 576,08 m tilbake med synleg ordinær last (1,660 km i alt). Eitt medvite feilval i praten; vanleg henting og levering, Per takka for grillrista, éi stjerne, tom/kopla rigg og Vaffel-Vigdis som neste kapittel direkte i resultatruta. Det er ikkje ei uavbroten prøve av kapittel 1–3.
- BTau passerte no også i CI ved alle fire liggjande storleikar med emulert side, ikkje ytre vindaugsresize. Rattnullstilling og verktøy vart hit-testa; Rett bak fullført med tastatur (16,07 m bakover, null treff, 0 i fart), og retur til start. Fysisk mobil eller kontroll er ikkje testa. SafeHouse etter faktisk kontakt (plassert start), brei plassert kampanje og oppstart/oppdrag bestod på nytt.

## Frå Per sitt resultat til ferdig vaffellevering (5. desember)

- [Køyring 47515010366](https://github.com/tibraxTIMB/GtanjA/actions/runs/47515010366), `671c93a`, 5/5 grupper. Dei to første kapitla var førehandssette i ei isolert lagring; frå vanleg SafeHouse-start fullførte prøva Per og Vigdis i same økt utan posisjonsplassering. Etter Per sitt resultat opna vanleg klikk på «Neste kapittel · Vaffel-Vigdis» ruta; 495,41 m til Vaffelstova, vanleg henting av synlege vaffelkassar, 264,48 m med last til Idrettsplass, tre rette svar og levering der, og 278,59 m tilbake utan last. Vigdis gav resultatet, ei stjerne og Post-Petra som neste kapittel. Ingen fysisk kontroll; testkøyringa brukte simulert Xbox og vanlege klikk.
- Fri ryggjesikt ved fire emulerte liggjande storleikar og Rett bak (15,98 m, null treff, tilbake til tittel) bestod igjen, liksom SafeHouse-frigjering, kampanjeregresjon med plasserte stopp og oppstart/oppdrag. Neste prøve køyrer kapittel 1–4 frå heilt fersk spelstart, utan førehandssett framdrift eller posisjonsplassering.

## Dei fire første kapitla frå ny spelstart (5. desember)

- [Køyring 47520182294](https://github.com/tibraxTIMB/GtanjA/actions/runs/47520182294), `60d0d57`, 5/5 nettlesargrupper. Sorteringsdebut, Hagebonanza, Grillrista som forsvann og Vaffelmeisterskapet vart alle fullførte i same økt frå tom lagring. Summert køyring på logga etappar: 6,273 km, utan førehandssett framdrift eller posisjonsplassering. Berit og Kari si lasting, BIR-portar og sortering; Per si samtale med eitt medvite feilval, henting og levering; Vigdis si lasting, transport, quiz, levering og retur med tom hengar. Resultatet synte Post-Petra som neste kapittel. Simulert Xbox og vanlege UI-klikk; ingen fysisk kontroll eller mobil.
- SafeHouse-frigjering, BTau-layout og Rett bak med 16,03 m bakover utan treff, kampanje med plasserte stopp og oppstart/oppdrag bestod også. Neste prøve startar med 1–4 eksplisitt førehandssette og testar Post-Petra som eigen flyt, ikkje uavbroten kapittel 1–5.

## Post-Petra: pakkelast, adressejakt og levering (5. desember)

- [Køyring 47525421026](https://github.com/tibraxTIMB/GtanjA/actions/runs/47525421026), `a626810`, 5/5 nettlesargrupper. Dei fire første kapitla var førehandssette. Frå vanleg SafeHouse køyrde vogntoget 678,27 m til Postterminalen, 853,34 m til Rådhuset og 257,32 m til Helsesenter (1,789 km utan posisjonsplassering). Pakka var synleg undervegs. Tre faktiske svar i Adressejakt, vanleg levering, Petra si avslutning med éi stjerne og Noldusen Nils som neste kapittel; tom kopla rigg. Simulert Xbox og vanlege klikk. Dette er ikkje ei uavbroten prøve av kapittel 1–5.
- SafeHouse lokal frigjering, BTau med 16,05 m bakover utan treff ved fire emulerte storleikar, plassert kampanje og oppstart/oppdrag bestod. Fysisk maskinvare er ikkje testa.

## Noldusen Nils: verkstaddelar og trygg stropp (5. desember)

- [Køyring 47528212868](https://github.com/tibraxTIMB/GtanjA/actions/runs/47528212868), `2ed985b`, 5/5 nettlesargrupper. Dei fem førre kapitla var førehandssette. Frå vanleg SafeHouse køyrde vogntoget 748,70 m til Bilverkstaden, deretter 367,95 m med synleg delelast til StropShop og 362,25 m tilbake (1,479 km utan posisjonsplassering). Eitt medvite feilval i Verkstadfeilsøking sperra ikkje oppgåva. Tre rette svar, ordinær levering, Nils sitt resultat med éi stjerne og Betrevitar-Bjarte som neste kapittel. Tanja var tom og kopla ved slutt. Simulert Xbox og vanlege klikk, ikkje fysisk maskinvare. Dette er ikkje ei samanhengande prøve av kapittel 1–6.
- SafeHouse, BTau (16,00 m bakover utan treff), plassert kampanje og start/oppdrag bestod. Neste prøve køyrer dei seks første kapitla i éi fersk økt utan førehandssette steg, og følgjer neste kapittel frå Vigdis sitt og Petra sitt resultat.

## Seks-kapittelforsøket stoppa ved trafikk på Per-returen (5. desember)

- [Køyring 47530946911](https://github.com/tibraxTIMB/GtanjA/actions/runs/47530946911), `538bd4c`, 4/5 nettlesargrupper. Frå tom lagring bestod Sorteringsdebut og Hagebonanza igjen. Per-samtalen kom vidare etter medvite feilval; Ombruksbutikken vart nådd og grillrista henta. På returen sat testsjåføren fast i eit gjenteke mønster med sidegliding og kontakt ved ein trafikkollidar nær `(-225, -1,5)`. Testsjåføren heldt gass med same rutespor, `stuck=0`, og nådde ikkje fram innan 385 s. Tanja var framleis kopla 29,13 m frå målet. Om ein spelar kan rygga eller passera er ikkje prøvd i denne køyringa; det er ikkje påvist hardlås. Per vart ikkje fullført i økta, og Vigdis, Petra og Nils vart ikkje nådde.
- SafeHouse, fri ryggjesikt og Rett bak (16,03 m utan treff), plassert kampanje og start/oppdrag bestod. Tidlegare bevis for samanhengande kapittel 1–4 og dei avgrensa prøvene av Petra og Nils står ved lag. Neste uavhengige prøve undersøker Bjarte si ryggjeinnkøyring; seinare diagnose av returen skal prøva reell nedbremsing, rygging eller forbi-køyring utan å fjerna trafikken.

## Bjarte: til StropShop, vidare prøve hjå SafeHouse (5. desember)

- [Køyring 47539514851](https://github.com/tibraxTIMB/GtanjA/actions/runs/47539514851), `abf5310`, 4/5 nettlesargrupper. Dei seks første kapitla var førehandssette. Vogntoget køyrde 589,20 m utan posisjonsplassering frå ordinær SafeHouse-start til StropShop og stoppa 5,38 m frå målet. Bjarte si Presisjonsbrief opna og godtok begge svara. Testen venta på det interne stadnamnet «Tanja sin heimebase» i den spelarsynlege navigasjonen, som viser «SafeHouse». Han stoppa før neste køyreetappe. Retta testen til å venta på «SafeHouse» og logga last og mål separat. Ingen rygging eller levering stadfesta; dette er ikkje ein påvist spelstopp.
- SafeHouse lokal frigjering, BTau, plassert kampanje og oppstart/oppdrag bestod også.

## Bjarte: køyrd heilt fram til ryggjeplassen (5. desember)

- [Køyring 47542329775](https://github.com/tibraxTIMB/GtanjA/actions/runs/47542329775), `b9f0d68`, 5/5 nettlesargrupper. Med seks kapittel førehandssette og ordinær SafeHouse-start køyrde testen 587,26 m til StropShop, svarte rett på begge spørsmåla og køyrde 588,53 m til SafeHouse med synleg stroppesett, kopla hengar og utan posisjonsplassering. Ved stopp var bilen 5,63 m frå målet og hengaren 10,33 m frå markeringa; ryggjegodkjenning var sperra. Ingen rygging eller returlevering i denne køyringa.
- SafeHouse-frigjering, BTau-ryggjesikt, kampanje med plasserte stopp og oppstart/oppdrag bestod. Neste prøve trekkjer fram, stoppar og ryggar med ordinær simulert kontroll før returleveringa, utan å endra spelreglar eller fysikk.

## Bjarte: faktisk rygging og tur til leveringsstaden (5. desember)

- [Køyring 47545307982](https://github.com/tibraxTIMB/GtanjA/actions/runs/47545307982), `a8b7c93`, 4/5. Starta på SafeHouse med dei seks tidlegare kapitla førehandssette. Med ordinær simulert kontroll, utan posisjonsplassering under turen: 587,45 m til StropShop, begge briefspørsmåla bestod, 586,88 m lasta heim. Trekte fram, stoppa og rygga; oppdragsteljaren registrerte 2,28 m i revers, hengaren stod 0,68 m frå markeringa og praktisk talt rett, farten var null og Tanja var kopla. Klikka «Godkjenn rygging» og køyrde 607,22 m attende til StropShop. 
- Ved levering viste spelet den generiske knappen «Lever last». Testen stoppa før klikk fordi han venta instruksjonsteksten. Neste kandidat gjer sjølve knappen meir presis: «Lever stroppesettet». Uendra stad og godkjenningsvilkår. Kapitlet er enno ikkje verifisert komplett utan plasserte stopp; dei andre fire nettlesargruppene bestod.

## Bjarte: ryggjeprøve og levering komplett (5. desember)

- [Køyring 47548262872](https://github.com/tibraxTIMB/GtanjA/actions/runs/47548262872), `72b4a31`, 5/5. Seks tidlegare kapittel førehandssette. Frå vanleg SafeHouse, utan posisjonsplassering: 589,77 m til StropShop, begge svara i Presisjonsbriefen, 587,40 m lasta heim. Vogntoget trekte fram, stoppa og rygga med ordinær simulert kontroll. Ryggjeteljaren viste 2,35 m; hengaren stod 0,86 m frå merket med null fart og praktisk talt rett, framleis kopla.
- Rygginga vart godkjend med ordinært klikk, og vogntoget køyrde 607,45 m tilbake til StropShop. «Lever stroppesettet» vart klikka, Bjarte gav sluttreplikken, éi stjerne, Sladre-Sissel som neste kapittel og tom kopla rigg ved retur til Fjordbyen. Dei ordinære etappane summerte ca. 1,78 km, pluss parkeringa. Ingen påstand om éin samanhengande 1–7-tur eller fysisk maskinvare.
- SafeHouse, BTau, kampanje med plasserte stopp og oppstart/oppdrag bestod. Vidare undersøkjer me reell trafikksituasjon på Per-returen; ikkje same test som det fullførte Bjarte-kapitlet.

## Per: vanleg retur med trafikk aktiv (5. desember)

- [Køyring 47554281546](https://github.com/tibraxTIMB/GtanjA/actions/runs/47554281546), `8997cf0`, 5/5. To tidlegare kapittel førehandssette. Frå ordinær SafeHouse-start køyrde vogntoget 506,43 m til Bensinstasjonen, kom vidare etter eitt medvite feilval i Smalltalk Escape, køyrde 575,16 m til Ombruksbutikken, henta grillrista, køyrde 575,26 m lasta attende, leverte og fekk éi stjerne. Om lag 1,657 km, simulert kontroll, ordinære klikk, ingen posisjonsplassering.
- Køyrde forbi førre kontaktstad med trafikk aktiv; `trafficRecovery: []`. Ingen rygging naudsynt i denne prøva, og ho stadfestar difor korkje gjenskaping, frigjering eller retting av den tidlegare glidinga. Ingen endring av trafikk- eller kollisjonskode. SafeHouse-frigjering, BTau, kampanje med plasserte stopp og oppstartsregresjon bestod.
- Sladre-Sissel: modellen stadfesta at eitt feilval i Faktajakt ikkje avanserer spørsmålet, dei tre rette svara opnar levering, og eitt feilval utan andre feil gav to stjerner og opna Fiskar-Frode. Modellresultat, ikkje nettlesarkøyring. Neste prøve køyrer dei fire etappane utan testplassering.

## Sladre-Sissel: Faktajakt og dokumentlevering komplett (5. desember)

- [Køyring 47559913943](https://github.com/tibraxTIMB/GtanjA/actions/runs/47559913943), `b28c219`, 5/5. Sju kapittel førehandssette. Ordinær start på SafeHouse: 571,42 m til Vaffelstova, 507,08 m til Bensinstasjonen, 565,36 m til Rådhuset, 99,42 m tilbake til Vaffelstova. Ca. 1,743 km, simulert kontroll, vanlege klikk, ingen posisjonsplassering. Deltakaren høyrde ryktet, prøvde eitt feilval som ikkje blokkerte quiz, gav tre rette svar, henta synleg last og leverte. Sluttreplikk, éi stjerne, tom og kopla Tanja og Fiskar-Frode som neste.
- SafeHouse, BTau, oppstart/oppdrag og kampanje med plasserte stopp bestod. Dette er ei eiga kapittel-8-økt, ikkje ei ubroten full kampanje. Neste kapittelprøve gjer mottaket av fiskekassane og Frode sin siste samtale tydelegare med konkrete handlingsknappar; inga endring i mål, vilkår eller køyrefysikk.

## Fiskar-Frode: fangst, levering og retur komplett (5. desember)

- [Køyring 47562899887](https://github.com/tibraxTIMB/GtanjA/actions/runs/47562899887), `d2113c2`, 5/5. Åtte kapittel førehandssette; vanleg SafeHouse og inga posisjonsplassering. Køyrde 496,84 m til Hamna, opna Fangstkontroll, testa eitt feilval og gav tre rette svar. Med synleg last køyrde vogntoget 311,95 m til Vaffelstova og klikka «Lever fiskekassane». 297,00 m tom retur til Hamna, «Høyr forklaringa», Frode si sluttreplikk og ei stjerne. Sykkel-Svein neste, tom kopla rigg. Ca. 1,106 km totalt.
- Dei fire andre gruppene bestod. Framleis simulert kontroll, ikkje fysisk maskinvare. Neste kontroll skil kampanjen Tour de Tanja frå sideoppdraget med sykkel: kampanjen får to konkrete knappar for henting/levering på Idrettsplassen og ei køyrd prøve; den separate regresjonen testar framleis sykkel-sideoppdraget. Ingen nye parkeringsvilkår i denne endringa.

## Sykkel-Svein: serviceutstyr tilbake på Idrettsplassen (5. desember)

- [Køyring 47565872866](https://github.com/tibraxTIMB/GtanjA/actions/runs/47565872866), `135434a`, 5/5. Ni tidlegare kapittel førehandssette. 293,36 m frå ordinær SafeHouse-start til Idrettsplass, «Hent sykkelutstyret», 815,52 m lasta til Bilverkstaden, Servicepunkt med eitt medvite feilval og tre rette. Deretter 789,79 m med last tilbake til Idrettsplass, «Lever sykkelutstyret», sluttreplikk, éi stjerne, tom kopla Tanja og Traktor-Tor som neste. Totalt om lag 1,899 km med simulert kontroll og vanlege klikk, utan posisjonsplassering.
- SafeHouse, BTau, kampanje med plasserte stopp og oppstart bestod. Sykkel-sideoppdraget har si eiga regresjonsprøve og er ikkje det same som Tour de Tanja. Ikkje ei ny, uavbroten full kampanje eller verifisering på fysisk mobil/kontroll. Neste prøve er Traktor-Tor med konkrete hente-/leveringsknappar.

## Traktor-Tor: trevirke og gjerde levert (5. desember)

- [Køyring 47568712930](https://github.com/tibraxTIMB/GtanjA/actions/runs/47568712930), `cdc49a9`, 5/5. Ti tidlegare kapittel førehandssette. Frå vanleg SafeHouse: 1 264,35 m til Gardane, lasta gjerde og trevirke, 840,74 m til Sagbruket og gjennom Gjerdeverkstaden med eitt medvite feilval og tre rette, 841,93 m til Gardane. «Lever det nye gjerdet», sluttreplikk, éi stjerne, tom og kopla Tanja. Camping-Camilla neste. Ca. 2,947 km utan testplassering med simulert kontroll.
- SafeHouse, BTau, kampanje med plasserte stopp og oppstart/oppdrag bestod. Neste runde med Camping-Camilla testar teltutstyr og madrass via tre tydelege knappetekstar før Campingbygging; mekanikk, stopp og vilkår er uendra.

## Camping-Camilla: første etappe og første henting (5. desember)

- [Køyring 47571649838](https://github.com/tibraxTIMB/GtanjA/actions/runs/47571649838), `daa72f9`, 4/5. Elleve kapittel førehandssette. Ordinær SafeHouse til Campingplassen med simulert kontroll: 732,02 m utan posisjonsplassering, stoppa 5,45 m frå målet med Tanja kopla. Opna Camilla-intro og klikka «Hent teltutstyret». Oppdraget rapporterte trelast vidare mot PimpMyTrailer, men den samtidige synlegheitssjekken viste enno ikkje last. Rute og lastmodell blir oppdaterte i ulike delar av spelet.
- Neste prøve ventar på eit synleg lastobjekt og loggar om det faktisk kjem; ingen endra spelkode. Ingen påstand om at visinga var øydelagd eller reparert. Dei tre andre etappane, quiz og levering vart ikkje nådde. Dei andre nettlesargruppene bestod.

## Camping-Camilla: synleg teltutstyr, trafikktreff før neste stopp (5.–6. desember)

- [Køyring 47574538050](https://github.com/tibraxTIMB/GtanjA/actions/runs/47574538050), `14cc65b`, 4/5. Elleve kapittel førehandssette. Frå vanleg SafeHouse vart det køyrt 730,61 m til Campingplassen utan posisjonsplassering. «Hent teltutstyret» gav lasttypen wood og synleg last i nettlesaren før neste etappe. Førre test las for tidleg; ingen lastvisingsfeil er påvist.
- Mot PimpMyTrailer hadde vogntoget køyrt 1 020,92 m totalt på den etappen då den automatiske sjåføren nådde 385 s-fristen. Han stod framleis 49,32 m frå målet, glidande sakte omkring `(-378,68,-0,94)` med gass og trafikk framfor, `stuck=0`, kopla. Den vanlege testføraren heldt same rutespor; brems, rygging eller ny trasé vart ikkje prøvd her. Ingen påstand om hardlås. Dei neste hentingane, Campingbygging og resultat er ikkje verifiserte utan testplassering. Dei andre gruppene bestod.
- Pål si uavhengige prøve går vidare. Seinare test kan prøva kontrollert oppbremsing og avgrensa rygging i denne situasjonen med trafikken aktiv, utan flytting av spelobjekt.

## Professor Pål: balanse, parkering og retur til skulen (6. desember)

- [Køyring 47579965918](https://github.com/tibraxTIMB/GtanjA/actions/runs/47579965918), `da0ff35`, 5/5. Tolv tidlegare kapittel førehandssette. Vanleg SafeHouse-start og inga posisjonsplassering. 285,42 m til skulen og henta utstyr, 592,05 m til Byggjevarehuset og Balanselaboratoriet med eitt medvite feilval og tre rette, 650,57 m lasta til SafeHouse.
- Faktisk framtrekk og rygging med simulert kontroll: oppdragsteljaren viste 2,38 m, hengaren stod rett og kopla 0,65 m frå markeringa, null fart og null støytreff ved stopp. Godkjende rygginga, køyrde 303,27 m til skulen og leverte forsøksutstyret. Sluttreplikk, éi stjerne, tom kopla Tanja og Gunnar Gaupen neste. Fire vegbein på ca. 1,831 km pluss manøveren; ikkje fysisk maskinvare eller uavbroten kampanje.
- Dei andre fire gruppene bestod. Neste runde prøver kontrollert brems og avgrensa rygging på Camilla-etappen dersom trafikksituasjonen faktisk kjem att. Det er berre ein testsjåførstrategi, inga endring i trafikken eller spelet.

## Camping-Camilla: trafikkontakt flytta seg mellom dei to prøvene (6. desember)

- [Køyring 47582731917](https://github.com/tibraxTIMB/GtanjA/actions/runs/47582731917), `844a165`, 4/5. Elleve kapittel førehandssette. Frå ordinær SafeHouse køyrde vogntoget 753,48 m til Campingplassen utan posisjonsplassering og henta synleg teltutstyr. PimpMyTrailer-etappen stoppa etter 93,86 m køyrd, ved `(160,73,134,87)`, med null fart, `stuck=8`, kopla rigg og trafikk nær både bil og hengar. Det er ein annan stad enn førre gliding.
- Retreat-triggeren kravde gliding og vart ikkje aktivert: `trafficRecovery: []`. Ved dette stopppunktet var `sliding=false`. Rygging og spelarberging vart ikkje prøvde, og ingen hardlås er påvist. Det krev ei meir målretta prøve av faktisk stopp med trafikk både framme og bak. Campingbygging og levering står framleis att. Fire andre nettlesargrupper bestod.
- Neste kandidat tek i bruk fokusløpet medan Gunnar sin ordinære quiz og BIR-tilkomst blir prøvde; seinare sortering og retur krev eigne kontrollar. Full regresjon står ved lag kvar tredje runde.

## Gunnar: frå StropShop gjennom BIR-porten (6. desember)

- [Køyring 47585468010](https://github.com/tibraxTIMB/GtanjA/actions/runs/47585468010), `395a10a`, full modus, 5/5. Tretten kapittel førehandssette. Ordinær SafeHouse-start og ingen posisjonsplassering. Køyrde 588,49 m til StropShop, henta synleg stroppkasse, 376,02 m til Byggjevarehuset, eitt medvite feilval og tre rette i Stroppduellen, 310,39 m til BIR, deretter 30,98 m inn. Begge vogner gjennom porten, roleg stopp og kopla Tanja. Ca. 1,306 km.
- Oppdraget var framleis aktivt, og sortering, utport og retur vart ikkje prøvd. Dei fire grunnkontrollane bestod. Neste runde prøver heile denne løypa vidare via Restavfall og fysisk utport til StropShop. Dette er den første planlagde fokusrunda, ikkje ein ny full regresjon.

## Gunnar: sortering på Restavfall og retur komplett (6. desember)

- [Køyring 47588236584](https://github.com/tibraxTIMB/GtanjA/actions/runs/47588236584), `1795dc7`, fokus 1/1 og modelltestane grøne. Tretten kapittel førehandssette; ordinær SafeHouse-start. 587,92 m til StropShop, 375,27 m til Byggjevarehuset, Stroppduellen med eitt medvite feilval og tre rette, 310,48 m vidare til BIR, 31,19 m gjennom porten, 314,76 m til Restavfall. Kasserte stropper leverte ved rett mottak. Begge vogner kom ut porten, og 201,84 m retur til StropShop enda med sluttreplikk, éi stjerne, tom kopla Tanja og Tommy som neste. Ca. 1,822 km utan posisjonsplassering med simulert kontroll.
- Nettlesarscenariet brukte ca. 8 minutt; fokusdelen med innleiande pause og modelltestar rundt 11 minutt. Ein ny full pakke vart ikkje køyrd her; førre fulltest bestod. Neste fokus prøver Tommy sin naturlege køyreveg og Blindside i same kapittel.

## Tommy: naturlege etappar og Blindside i same økt (6. desember)

- [Køyring 47590906552](https://github.com/tibraxTIMB/GtanjA/actions/runs/47590906552), `3f9f31e`, fokus 1/1 og modelltestane bestod; ikkje full nettlesarregresjon. Fjorten kapittel førehandssette, men ingen posisjonsplassering. 508,21 m SafeHouse til Bensinstasjonen; eitt feilval og to rette i Tysse-kontrollen, 789,85 m lasta til Hamna, levering, 499,41 m til SafeHouse.
- Ordinær kampanjeinngang til Blindside: 17,60 m bakover, 0 framover, ingen treff, mål godkjent. Tilbake same stad i byen med 0 m avvik, Tanja kopla. 512,94 m til Bensinstasjonen, sluttreplikk, éi stjerne, Trine opna. Ca. 2,310 km på veg pluss prøva, simulert kontroll.
- Neste uavhengige omprøve gjeld Camilla sin trafikkstans. Testføraren skil full stans frå gliding, sjekkar rommet bak hengaren før og under forsiktig rygging og ventar i ro når det er blokkert. Ingen endring i spelmekanikk eller trafikk. Dette er ikkje på førehand ei løysing på fastkøyringa.

## Camilla: verifisert trafikkstans og sperra ryggjeveg (6. desember)

- [Køyring 47593509505](https://github.com/tibraxTIMB/GtanjA/actions/runs/47593509505), `f92d80d`, full 4/5. Elleve kapittel førehandssette. 752,64 m frå ordinær SafeHouse til Campingplassen utan poseplassering, synleg teltutstyr. Deretter 96,72 m på neste etappe før ny stopp nær `(158,26,135,28)`. Trafikk registrert rundt vogntoget, fart 0 og hengar kopla. Denne gongen vart full stans fanga opp; kontrollen sleppte gassen og valde å ikkje rygga med blokkert bane bak hengaren. Etter 16 sekund utan registrert fri veg avslutta forsøket. Returdistanse 0 m. Dette er ikkje bevis på at ordinær spelarberging ikkje fungerer.
- Ingen trafikkflytting eller spelmekanikk endra. Dei fire andre kontrollgruppene bestod. Camilla er ikkje komplett utan testplassering. Ein målretta seinare test bør prøva den ordinære spelarhandlingen for å manøvrera seg laus, utan å endra trafikken. Trine går vidare uavhengig.

### 6. desember kl. 03.10: Trine Tredal, to separate mottak på BIR

- [Actions 47595878546](https://github.com/tibraxTIMB/GtanjA/actions/runs/47595878546), `7ab9199`, fokus 1/1 og modelltestane grøne. Kapittel 1–15 var førehandssette; posisjonen starta ordinært på SafeHouse. Ingen testplassering under kapittelet; simulert Xbox.
- 559,19 m til PimpMyTrailer, 269,24 m til Industriparken, 230,79 m til BIR, 30,37 m gjennom innporten, 123,07 m til Gjenbruksbua med demonstrasjonsutstyr og 55,74 m vidare til Papp / papir med emballasje. 304,71 m attende til PimpMyTrailer med registrert utport. Ca. 1,573 km til saman.
- Begge leveringar gjekk via synlege knappar ved ulike mottak. Sluttresultat med éi stjerne og Kontor-Knut som neste. Denne køyringa er ikkje ein full regresjon eller éi samanhengande køyring av kapittel 1–16.

### 6. desember kl. 03.39: Camilla, «Manøvrer laus» flytta hengaren

- [Actions 47598615292](https://github.com/tibraxTIMB/GtanjA/actions/runs/47598615292), `7706641`. 750,32 m frå SafeHouse til Campingplassen, synleg teltutstyr, deretter 93,22 m i retning PimpMyTrailer til fram- og bakrom var sperra. Ingen testplassering i kapittel 12; dei elleve føregåande kapitla var førehandssette.
- Ved stillstand vart den synlege «Manøvrer laus»-knappen trykt. Bilen stod på same punkt, men Tanja sitt midtpunkt flytta om lag 3,76 m med annan vinkel. Last, kopling, GPS-mål og køyrelengd var uendra. Dette var rørsle frå spelet si berging, ikkje køyrd distanse.
- Fokus 0/1: testkravet feilaktig kravde at bilen flytta seg. Spelkoden tillèt å svinga vogntoget rundt bilen. Etterkontroll og vidare køyring vart derfor ikkje køyrde; ingen stadfesta flukt frå køa enno. Neste test godtek reell lokal rørsle i éin av dei to vognene og krev framleis vidare køyring.

### 6. desember kl. 04.36: Camilla kom laus i festivaltrafikken, men returen står att

- [Actions 47601045304](https://github.com/tibraxTIMB/GtanjA/actions/runs/47601045304), `a18c0f1`, full 4/5. SafeHouse-berging, BTau, kampanje-UI med plasserte stopp og oppstart/oppdrag var grøne.
- Camilla: 749,11 m til Campingplassen med ordinær oppdragsstart og synleg teltutstyr. Deretter 97,02 m inn mot festivaltrafikk før stillstand. Den synlege «Manøvrer laus»-knappen flytta bilen 1,50 m og hengaren 1,93 m, utan å endra kopling, last, oppdrag, mål eller odometer. Etterpå køyrde vogntoget 733,05 m til PimpMyTrailer med vanleg simulert kontroll. Berginga si flytting er ikkje tald som køyrelengd.
- Tok med teltstengene, køyrde 717,11 m til Møbelbutikken og lasta synleg madrass. På returen køyrde testen 541,54 m, men gjekk ut på tid i stormtrafikk 72,07 m frå Campingplassen. Det var framleis målt fart (0,87 m/s), så dette er ikkje ein påvist hardlås. Retur, Campingbygging og sluttskjerm er ikkje verifiserte utan plassering.
- Samla 2,838 km utan testplassering i kapittelet. Kapittel 1–11 var førehandssette. Testen nytta simulert Xbox; ingen maskinvaretest eller publisering.

### 6. desember kl. 05.14: Kontor-Knut, første lasting verifisert

- [Actions 47606074509](https://github.com/tibraxTIMB/GtanjA/actions/runs/47606074509), `c5d5deb`, fokus 0/1. 640,43 m frå normal SafeHouse til Rådhuset med simulert Xbox og kapittel 1–16 førehandssette. Saksdokumenta vart lasta på Tanja via den synlege knappen.
- 863,00 m køyrd lasta i retning Postterminalen; testen heldt gass i tett trafikk og gjekk ut på tid 118,23 m frå målet med hengaren framleis kopla. Ingen berging prøvd eller hardlås påvist i denne køyringa.
- Neste kandidat nyttar den verifiserte bergingsprøva også ved Knut si lasta ferd. Første knapp er meir konkret: «Last saksdokumenta» i staden for «Last på Tanja». Ingen endring i last, rute eller krav.

### 6. desember kl. 05.41: Kontor-Knut fullførte dokumentkjeda

- [Actions 47608520870](https://github.com/tibraxTIMB/GtanjA/actions/runs/47608520870), `9d34558`, fokus 1/1 og modelltestane grøne. Dei 16 føregåande kapitla var førehandssette; ingen testplassering under kapittel 17.
- Frå SafeHouse 639,62 m til Rådhuset, 859,53 m lasta til Postterminalen, 645,62 m til Politistasjonen og 205,00 m tilbake. Totalt 2,350 km med simulert Xbox. Den nye «Last saksdokumenta»-knappen vart verifisert og trykt, og dokumenta vart frakta og levert med vanleg spelhandling.
- Eitt medvite feilval og tre rette i Dokumentkabalen, godkjend levering, éi stjerne og Ordførar-Odd som neste. Testen trong ikkje utløyse berging i denne runden, så han er ikkje ei ny bergingsstadfesting.

### 6. desember kl. 06.31: Ordførar-Odd fullførte byfesten

- [Actions 47611039985](https://github.com/tibraxTIMB/GtanjA/actions/runs/47611039985), `323f292`, full 5/5 og modelltestane grøne. Dei 17 føregåande kapitla var førehandssette. Normal SafeHouse-start og ingen testplassering i kapittel 18.
- Fem etappar med simulert Xbox: 640,03 m til Rådhuset, 348,04 m til Idrettsplass med scene, 279,39 m til Vaffelstova, 264,66 m til Idrettsplass med vaflar og 348,91 m til Rådhuset. Totalt 1,881 km med verkeleg køyrefysikk.
- Scene og vaflar lasta og lossa via spelgrensesnittet; medvite feilval og tre rette i Byfestlogistikk. Politisk støtte stadfesta, éi stjerne og Elgopaten opna. Ingen publisering eller fysisk kontrolltest.

### 6. desember kl. 07.26: Elgopaten fekk konfirmasjonsbiletet tilbake

- [Actions 47615661323](https://github.com/tibraxTIMB/GtanjA/actions/runs/47615661323), `8e677de`, fokus 0/1. Dei 18 føregåande kapitla var førehandssette; simulert Xbox og ingen testplassering i kapittel 19.
- 639,69 m til Rådhuset, 698,84 m til Byggjevarehuset, 858,94 m til Gardane med biletet (sett på skiltet med synleg spelhandling), 1 076,86 m til Bensinstasjonen og synleg stadfesting der. Returen køyrde 978,54 m før timeout i stormtrafikk, 244,15 m frå Gardane. Kopla hengar, målt fart 1,03 m/s, inga stadfesta hardlås.
- Totalt ca. 4,253 km. Forsoning og passasjertur ikkje verifiserte. Neste køyring testar aktiv brems og kontrollerer bakrom før eventuell rygging i den siste etappen. To generelle knappar er endra til «Last konfirmasjonsbiletet» og «Set biletet på elgskiltet», utan endring i oppdragskrava.

### 6. desember kl. 07.52: Dei tydelegare elgskilt-knappane er verifiserte

- [Actions 47618398895](https://github.com/tibraxTIMB/GtanjA/actions/runs/47618398895), `f3a6bc7`, fokus 0/1. «Last konfirmasjonsbiletet» og «Set biletet på elgskiltet» viste rett og fungerte via vanlege UI-trykk, med synleg last og korrekt lossing.
- 641,89 m Rådhuset, 698,74 m Byggjevarehuset, 855,39 m Gardane. Testen køyrde vidare 1 087,09 m mot Bensinstasjonen, men gjekk ut på tid 109,05 m unna, i sakte trafikk. Kopla, 0,89 m/s, inga stadfesta hardlås. Den ekstra trafikklogikken var avgrensa til siste etappe og vart ikkje nådd.
- Ca. 3,283 km i denne runden, utan testplassering etter 18 førehandssette kapittel. Forsoning og passasjertur uverifiserte. Startar Rolf-finale som uavhengig test.

### 6. desember kl. 08.46: Rolf-finalen og spa-handboka bestod utan plasserte stopp

- [Actions 47620660984](https://github.com/tibraxTIMB/GtanjA/actions/runs/47620660984), `e692121`, full 5/5 og modelltestane grøne. Dei 19 føregåande kapitla var førehandssette. Normal SafeHouse-start, ordinære stopp og simulert Xbox; peikaren vart brukt til vaskehald.
- 640,47 m til Rådhuset, 529,27 m til Bil- og hengarvask, 230,49 m til BIR, 568,13 m til Politistasjonen, 415,53 m til Bensinstasjonen og 565,13 m tilbake til Rådhuset. Totalt 2,949 km.
- Tanja vart vaska til synleg 100 %, miljø- og trafikkfråsegner vart stadfesta, Benzen si utgreiing og sluttbehandlinga vart godkjende. Handboka vart opna frå det faktiske sluttpanelet. Éi stjerne, inga neste oppgåve, tom og kopla hengar. Dette verifiserer finalekapittelet, ikkje ei samanhengande køyring av alle 20.

### 6. desember kl. 09.11: Camilla-omprøva stoppa før teltutstyret

- [Actions 47625606335](https://github.com/tibraxTIMB/GtanjA/actions/runs/47625606335), `77959b4`, fokus 0/1. Etter 798,03 m frå ordinær SafeHouse gjekk fyrste Campingplassen-etappe ut på tid, 72,86 m frå mål. Simulert Xbox, ingen testplassering etter 11 førehandssette kapittel.
- I festivaltrafikken heldt testsjåføren gassen mot trafikk. Det var framleis kopling og målt fart 0,87 m/s, men framdrifta langs ruta stod. Denne runden nådde aldri lasta retur, så han endrar ikkje den verifiserte lasta berginga frå før.
- Den forsiktige testsjåføren er no utvida til alle fire Camilla-etappane, også før første lasting, og begge tomme Elgopaten-etappane som tidlegare har gått ut på tid. Ingen endring i produksjonsfysikk.

### 6. desember kl. 09.48: Elgopaten, kontrollert rygging i tett trafikk

- [Actions 47628423797](https://github.com/tibraxTIMB/GtanjA/actions/runs/47628423797), `5ecd0a1`, fokus 0/1. 643,33 m til Rådhuset, 698,44 m til Byggjevarehuset, 856,26 m til Gardane med biletet. Dei to nye knappane bestod igjen.
- Køyrde 840,86 m av etappen mot Bensinstasjonen. Testen bremsa ved kontakt, sjekka bakrom, rygga kontrollert 4,28 m og venta på fri veg. Han stoppa med hengaren kopla 113,31 m frå målet då korridoren framleis var oppteken etter ventebudsjettet. Ingen hardlås påvist. Forsoning og passasjertur står att.
- Totalt ca. 3,039 km, vanleg spelstart, 18 kapittel førehandssette, simulert Xbox og ingen testplassering. Neste køyring prøver Camilla sjølvstendig med den utvida trafikkprøva.

### 6. desember kl. 10.43: Camilla kom laus med last for andre gong

- [Actions 47630751876](https://github.com/tibraxTIMB/GtanjA/actions/runs/47630751876), `8e597f1`, full 4/5 og modellsjekkane bestod. SafeHouse-berging, BTau, kampanjehandlingar med plasserte stopp og oppstart/oppdrag bestod.
- Camilla: 750,32 m til Campingplassen, 97,86 m vidare med last til stillstand. Synleg «Manøvrer laus» vart trykt og flytta bilen 1,50 m og hengaren 1,76 m. Last, kopling, steg, mål og odometer var uendra. Deretter 734,29 m faktisk køyrt til PimpMyTrailer og 721,25 m til Møbelbutikken. Madrassen vart lasta via ordinært spelgrensesnitt.
- På returen køyrde testen 233,44 m, men avbraut bergingsforsøket ved sine tryggleiksgrenser 77,02 m frå campingplassen. Hengaren var kopla og vogntoget var ikkje påvist hardlåst. Totalt 2,537 km utan testplassering, 11 kapittel førehandssette og simulert Xbox. Campingbygging og sluttresultat er framleis ikkje verifiserte utan plasserte stopp.

### 6. desember kl. 11.06: Sju tydelegare knappar bestod

- [Actions 47636234262](https://github.com/tibraxTIMB/GtanjA/actions/runs/47636234262), `e21b514`, fokus 1/1 og modellsjekk grønt. Faktisk synlege og brukte knappar: «Last scenemateriala», «Lever scena», «Last vaflane», «Stadfest støtta», «Last saksmandatet», «Ta imot miljøfråsegna», «Ta imot trafikkfråsegna».
- Kapittel 18–20 fullførte med ekte nettlesarklikk og testplasserte stopp. Vask og handbok bestod. Dette er ein målretta UI-regresjon, ikkje naturleg gjennomkøyring av Elgopaten eller ei ny fysisk kontrollprøve.

### 6. desember kl. 11.37: Elgopaten-forsoning bestod, påstiging står att

- [Actions 47638746422](https://github.com/tibraxTIMB/GtanjA/actions/runs/47638746422), `8d263d0`, fokus 0/1. Kapittel 19 vart fullført med to stjerner via verkelege klikk ved plasserte stopp. Venskap vart ikkje førehandssett.
- Testen plasserte vogntoget éin gong ved den levande elgen, fann og trykte den synlege invitasjonen. Han såg ikkje «Avslutt tur» innan fristen. Inga verifisert påstiging, køyring eller avstiging. Ny prøve loggar verkelege pekarhendingar, fart, avstand, boardingstatus og eventuelle nettlesarfeil for å skilja speldefekt frå testplassering.
