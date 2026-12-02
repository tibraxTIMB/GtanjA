# MASTER DRIVE 100 + BIR WORLD 30 — GTanjA 6 / BIR City
Dato 2026-12-01. Baseline DRIVE252 bfad57536df165c9b51c57840342afeef3b87e51; PR #6.
130 nye arbeidsordrar (100 grunnordrar + 30 BIR-ordrar), ikkje påstand om fullført arbeid. Alle P0/P1 og P2 er del av samla kø. Nullbudsjett, separat repo, ingen endringar i GarasjeGym eller Kontorkaffe.

## Køyrereglar
Start A01–A04, J01 og I01. Deretter A–H i avhengnadsorden, K–M (BIR WORLD), I02–I10 og J02–J10. I01-profilering skal nyttast løpande; J02–J10 omfattar også BIR WORLD. Om ei ordre har blokkering, prøv opptil to avgrensa reparasjonar, dokumenter årsaka og fortset med uavhengige ordrar. Ikkje hopp over avhengnader. Les oppdatert grein før kvar pakke. Implementer, test, lagra commit, oppdater status per ID med SHA og testbevis. Ingen påstand om bakgrunnsarbeid eller ferdig test før verifisert. Stopp ved ressurs-/verktøygrense med neste ordre og checkpoint, eller ved publiseringsporten. Ikkje svekk testar eller endre eksisterande data. Gjenbruk motorane. BTAU og Plug & Pray skal behalda realistisk manuell presisjon; ingen automatisk styring, ikkje høgare fartsgrense. Ingen betalingsløysingar eller tredjepartsressursar utan kompatibel lisens. Referansar: CarX Street, Truckers of Europe 3, GRID Autosport, Asphalt Legends og Google Maps som designinspirasjon.

## Baseline og kjende avvik
- WELTBAU 46732927219: load-handoff og pedal-safety grøne; actual gameplay stoppa ved fullscreen resize i living-browser-34.mjs:42. Tidlegare 251 portrait-overlapp dokumentert; retting ikkje verifisert. Software-renderer målte 0,22 FPS og 5436 renderers, ikkje eit fysisk mobilresultat.
- Fjord Drive QA 46732911219: success. Original logo lasta i 252; høgoppløyseleg originalfoto ikkje påvist. Ingen ny fotoidentitet skal diktast opp.
- Ingen påstand om ferdig fysisk mobiltest, faktisk skjermbiletegjennomgang eller publisering.

## A – Tanja-identitet og oppstart
Prioritet P0/P1. Avhengnader: A før B–J; A01–A04 først. Relevante filer: weltbau.html, tanja-03.mjs, playcanvas-runtime-249.mjs, living-browser-34.mjs.

- [x] **A01** Rett fullscreen-resize i nettlesar-QA; gjenopprett normalt vindauge før viewport-byte. Godkjenningsport: Fire storleikar fullførte utan protokollfeil.
- [ ] **A02** Verifiser importkjeda mot GitHub Pages, inkludert MIME og CDN-fallback. Godkjenningsport: Oppstart frå publisert URL; begge CDN-feil gir lesbar diagnostikk.
- [ ] **A03** Skil kald oppstart, gjenopptaking og ny tur; vis faktisk lastestatus. Godkjenningsport: Ingen falsk 100 % eller fastlåst lasteskjerm.
- [x] **A04** Kontroller original Tanja-logo byte-for-byte mot diplomressursen. Godkjenningsport: Same ressurs, ingen generert erstatning.
- [ ] **A05** Bruk faktisk 3D-Tanja 750XL som hero i startprofilen, med nasehjul nede; ikkje påstå at render er foto. Godkjenningsport: Same modell og livery som spelet, alle hjul synlege.
- [ ] **A06** Bygg responsiv startkomposisjon med logo, hero og éin primærknapp. Godkjenningsport: Ingen avkutta motiv eller knappar i fire viewportar.
- [ ] **A07** Gjer hurtigkopling til tydeleg startval utan å omgå state-validering. Godkjenningsport: Start tur med korrekt wire, straum, nasehjul og posisjon.
- [ ] **A08** Vis Fortsett med aktivt oppdrag eller fri køyring basert på lagra state. Godkjenningsport: Reload gjenopprettar same tur utan duplikat.
- [ ] **A09** Gjer Academy, oppdrag og innstillingar sekundære med visuell hierarki. Godkjenningsport: Alle tre kan nåast med maksimalt to trykk.
- [ ] **A10** Legg inn lesbar build-ID i innstillingar og diagnostikk, ikkje over gameplay. Godkjenningsport: Rett SHA/release vist i begge flater.

## B – HUD og informasjon undervegs
Prioritet P0/P1. Avhengnader: A01; B før C/D/I. Relevante filer: weltbau.html, main-33.mjs, gameplay-view-250.mjs.

- [x] **B01** Etabler felles HUD-layout med målte safe areas og faktisk panelhøgd. Godkjenningsport: Ingen overlapp på 360×640, 412×915, 693×320, 924×428.
- [ ] **B02** Mål også 320×568, 393×852, 844×390 og 1280×720. Godkjenningsport: Alle kritiske kontrollar innan viewport.
- [ ] **B03** Fart, gir og fartsgrense i éin kompakt instrumentklynge. Godkjenningsport: Lesbar ved minste viewport, utan dobbeltvisning.
- [x] **B04** Separat navigasjonsstripe med avstand og neste handling. Godkjenningsport: Instruksjonen er synleg i portrett og landskap.
- [ ] **B05** Prioriter kontekstmeldingar: kritisk > manøver > oppdrag > sosialt. Godkjenningsport: Ingen to samtidige toastar over same felt.
- [ ] **B06** Samle oppdragets namn, neste handling og framdrift i eitt kompakt panel. Godkjenningsport: Lang tekst blir ikkje avkutta; full tekst på trykk.
- [ ] **B07** Skjul NPC/verkstad-CTA ved fart; vis ved roleg tilnærming med hysterese. Godkjenningsport: Ikkje flimmer rundt terskelen.
- [ ] **B08** Flytt sekundære instrument og feilsøking til eit valfritt detaljpanel. Godkjenningsport: Fri køyring viser berre nødvendig info.
- [ ] **B09** Innfør kontrast, tekstskalering og trykkflatekrav utan boks-i-boks. Godkjenningsport: Tekstkontrast minst 4,5:1 normalt; hovudhandlingar 44 CSS px der plass tillet.
- [ ] **B10** Test lange nynorske namn, meldingar, zoom og alle modal-overgangar. Godkjenningsport: Ingen skjulte obligatoriske handlingar eller trykk som fell gjennom.

## C – Google Maps-inspirert navigasjon
Prioritet P1. Avhengnader: B01–B04; før D07 og I. Relevante filer: navigation-111.mjs, main-33.mjs, navigation-test-111.mjs.

- [ ] **C01** Fjern retningsfeil ved venstre/høgre-sving med syntetiske aksekart. Godkjenningsport: Fire kardinalretningar og begge svingretningar testar korrekt.
- [ ] **C02** Identifiser faktiske kryssmanøvrar framfor kvar vegkurve. Godkjenningsport: Samanhengande kurve gir ikkje serie falske svingvarsel.
- [ ] **C03** Varsle også nær sving og grupper manøvrar med avstandsbasert hysterese. Godkjenningsport: Ingen hoppande instruksjon ved 0–12 m.
- [ ] **C04** Gi rundkøyringar rett avkøyringsnummer basert på veggraf. Godkjenningsport: Alle gyldige inn-/utkombinasjonar testast.
- [ ] **C05** Rutevalg skal respektere einveg, BIR-port og samanhengande vegnett. Godkjenningsport: Ingen rute gjennom sperra eller driftsareal.
- [ ] **C06** Forbetre map matching med retning, vegavstand og stabilitet ved parallelle vegar. Godkjenningsport: Rute hoppar ikkje tilfeldig mellom vegar.
- [ ] **C07** Rerut ved faktisk avvik; ikkje kvar meter. Godkjenningsport: Omruting innan 2 s etter stadfesta avvik; ingen loop.
- [ ] **C08** Adaptiv zoom, stabil heading-up og tydeleg posisjonspil med meir veg framover. Godkjenningsport: Framoverrute er synleg ved 0, 30 og 60 km/t.
- [ ] **C09** Stort kart med søk etter stad, NPC, verkstad og oppdrag; panorering og zoom. Godkjenningsport: Vel, zoom og lukk utan å mista mål eller tur.
- [ ] **C10** Vis attverande distanse og estimert reisetid, marker framme og stopp rettleiing. Godkjenningsport: Monoton nedgang på rett rute; avvik oppdaterer estimat.

## D – Køyrekjensle og fysikk
Prioritet P1. Avhengnader: A02, B03; D før E/F/H. Relevante filer: drive-21.mjs, cockpit-input-08.mjs, road-feel-231.mjs, reverse-profile-73.mjs.

- [ ] **D01** Mål faktisk akselerasjon 0–30/50 km/t, med og utan last på flat veg. Godkjenningsport: Baseline og etterverdi lagra i rapport.
- [ ] **D02** Juster framover-motorkurve i arkademodus for meir umiddelbar respons. Godkjenningsport: Betre 0–30-tid mot baseline; ingen høgare fartsgrense.
- [ ] **D03** Kalibrer pedalopptrapping og slepp-respons utan hopp eller etterheng. Godkjenningsport: Monoton gassrespons; slepp gir null gass neste steg.
- [ ] **D04** Juster rullefriksjon, motbakke og fartstap med last. Godkjenningsport: Stabil fart ved lovleg full gass; tydeleg lastskilnad.
- [ ] **D05** Behald faktisk bremsekapasitet og retningslås ved motsett pedal. Godkjenningsport: Pedaltryggleik og stopplengdetestar grøne.
- [ ] **D06** Synkroniser simuleringstid, trafikktid og frame recovery med fast timestep. Godkjenningsport: 30/60 FPS gir ≤5 % distanseavvik; stalls avgrensa.
- [ ] **D07** Tydleggjør svinghjelp som valfri; unngå skjult fartskutt på rett veg. Godkjenningsport: Samanlikn manuell/hjelp; ingen assist i presisjon.
- [ ] **D08** Fjern unødvendig kamera- og styringsforsinking utan å endra hengarens geometri. Godkjenningsport: Målt respons og stabilt svingforløp.
- [ ] **D09** Test bruer, stigning, grus, rundkøyring, BIR og full last på same rute. Godkjenningsport: Ingen tunnellering, jackknife-regresjon eller fastlåsing.
- [ ] **D10** Frys BTAU og Plug & Pray sine presisjonsparametrar som regresjonskontrakt. Godkjenningsport: Referansetest og manuell kopling med eksisterande toleransar.

## E – Kamera og visuell fartskjensle
Prioritet P1. Avhengnader: D01–D08. Relevante filer: road-feel-231.mjs, main-33.mjs, bz4x-cockpit-38.mjs.

- [ ] **E01** Følgjekamera med mjuk, avgrensa fartstilpassa FOV. Godkjenningsport: Jamn overgang, ingen brå zoom ved gass.
- [ ] **E02** Senk og trekk kamera kontrollert ved framoverfart; bevar sikt til Tanja. Godkjenningsport: Bil, hengar og vegkant synlege i representativ kurve.
- [ ] **E03** Bruk framoversyn gjennom kurver utan å snu kamera frå faktisk retning. Godkjenningsport: Ingen kameraomslag eller retningsforvirring.
- [ ] **E04** Lag tre følgjeavstandar: nær, normal og oversikt. Godkjenningsport: Byt med eitt trykk; lagra preferanse.
- [ ] **E05** Hald førarplass og speglar separate frå chase-presentasjon. Godkjenningsport: Optiske spegeltestar grøne; korrekt horisont.
- [ ] **E06** Forbetre kamerakollisjon mot terreng, vegg og tunnel. Godkjenningsport: Ingen gjennomkøyring av flater eller svart kamera.
- [ ] **E07** Reduser mikrorykk ved FPS-fall med avgrensa interpolasjon. Godkjenningsport: Mål kamerarørsle ved 15/30/60 FPS.
- [ ] **E08** Synleg fjøring, karosserirørsle og hjulrotasjon som samsvarar med fart. Godkjenningsport: Ingen kunstig hjulspinn ved stillstand.
- [ ] **E09** Forbetre baklys, bremselys og ryggelys knytt til tilstand. Godkjenningsport: Rette lys i dag/natt og alle gir.
- [ ] **E10** Gjer kameraeffektar valfrie med redusert rørsle-modus. Godkjenningsport: Slå av ekstra effektar utan å påverka fysikk.

## F – Touch, lyd og respons
Prioritet P1. Avhengnader: B, D. Relevante filer: main-33.mjs, cockpit-input-08.mjs, auto-gear-84.mjs, adaptive-feedback-09.mjs.

- [ ] **F01** Standardiser trykkflater og kontrollavstand for begge tomlar. Godkjenningsport: Ingen overlapp med meny, kart eller systemfelt.
- [ ] **F02** Test simultan gass og styring med ekte touch events. Godkjenningsport: Begge verdiar registrerte utan tapt pointer.
- [ ] **F03** Behald pointer capture og rydd state ved avbrot, rotasjon og bakgrunn. Godkjenningsport: Ingen hengande gass/brems.
- [ ] **F04** Gjer ratt, piler og tommelstyring lette å velja med forhåndsvising. Godkjenningsport: Byt utan å nullstilla lagra tur.
- [ ] **F05** Gjer venstrehendt oppsett reelt spegelvendt, inkludert informasjonsknappar. Godkjenningsport: Alle kontrollar nåelege og synlege.
- [ ] **F06** Forenkle automatgir-status: fram, brems, bak og slepp. Godkjenningsport: Ingen tvitydig eller overlappande status.
- [ ] **F07** Motorlyd som reagerer på belastning, gass og fart, med mjuk overgang. Godkjenningsport: Ingen knepp; lyd følgjer faktisk motorstate.
- [ ] **F08** Veglyd etter underlag og vind etter fart med balansert miks. Godkjenningsport: Grus/asfalt kan skiljast; ingen lyd ved pause.
- [ ] **F09** Valfri kort haptisk feedback for trykk, kollisjon og viktige signal. Godkjenningsport: Ingen vibrasjonsspam; fallback ved manglande støtte.
- [ ] **F10** Lyd- og kontrollpreferansar lagra lokalt med trygg reset. Godkjenningsport: Reload og mute fungerer; ingen autoplay-feil.

## G – Fjordbyen, trafikk og visuell verd
Prioritet P1/P2. Avhengnader: D, E; før I. Relevante filer: town-world-32.mjs, traffic-30.mjs, street-life-117.mjs, road-design-19.mjs.

- [ ] **G01** Revider vegmarkeringar og skilt frå førar- og chase-kamera. Godkjenningsport: Skilt peikar rett og er lesbare før kryss.
- [ ] **G02** Forbetre sikt og orientering ved minikraftverket/Kvernplassen og nærliggande avkøyrsler. Godkjenningsport: Målet kan finnast frå veg og kart utan gjetting.
- [ ] **G03** Verifiser BIR inn/ut, einvegssløyfe og leveringssoner. Godkjenningsport: Ingen tilgang til driftsveg; godkjend rute.
- [ ] **G04** Skil trafikkflyt frå statiske hinder og reduser unødvendig fastlåsing. Godkjenningsport: Ingen overlapp eller varig kø i definert stresstest.
- [ ] **G05** Betre synlegheit av vikeplikt og rundkøyringsinngangar. Godkjenningsport: Korrekt NPC-prioritet og synlege signal.
- [ ] **G06** Forbetre landemerke ved sentrum, hamna, fossen og industriområdet. Godkjenningsport: Fem kjende mål kan identifiserast visuelt.
- [ ] **G07** Skap varierande vegoppleving gjennom fjord, by og terreng utan kunstig fart. Godkjenningsport: Tre ruter med tydeleg forskjellig miljø.
- [ ] **G08** Synleg rivalidentitet på bil/hengar og kart når relevant. Godkjenningsport: Ingen feil rivalnamn eller duplikat.
- [ ] **G09** Optimaliser fotgjengarar og møtepunkt utan å fjerne dialogtilbod. Godkjenningsport: 19 eksisterande NPC-identitetar bevart.
- [ ] **G10** Forbetre nattlys, vegkontrast og tunnelovergangar. Godkjenningsport: Køyrebana synleg dag/natt utan blending.

## H – Oppdrag, Tanja og samanhengande spel
Prioritet P1. Avhengnader: A, B, C, D. Relevante filer: activities-31.mjs, city-session-86.mjs, dialogue-engine-33.mjs, tanja-voice-74.mjs.

- [ ] **H01** Gjer fri køyring til ein fullverdig modus utan oppdragspress. Godkjenningsport: 20 min fri køyring utan tvungne dialogar.
- [ ] **H02** Vis neste handling i aktivt oppdrag, ikkje heile manus. Godkjenningsport: Oppdrag kan fullførast utan opne ekstra panel.
- [ ] **H03** Gi klar framdrift frå henting via lasting og BIR-sortering. Godkjenningsport: Tilstandar i rett rekkjefølgje.
- [ ] **H04** Tanja-kommentarar skal vera lune, kontekstuelle og sjeldne. Godkjenningsport: Ingen identisk gjentaking innan cooldown.
- [ ] **H05** Prioriter navigasjon framfor småprat ved manøver. Godkjenningsport: Svinginstruksjon blir ikkje overskriven.
- [ ] **H06** Gjer NPC-møte frivillige og lett å avslutta. Godkjenningsport: Stopp, snakk, avslutt og køyr vidare utan lås.
- [ ] **H07** Tydleg skilje mellom speloppdrag, fri Academy og tilbake til byen. Godkjenningsport: Same posisjon, last og oppdrag ved retur.
- [ ] **H08** Vis diskret positiv feedback ved oppdaging og fullført oppdrag. Godkjenningsport: Belønning skjer éin gong, ikkje ved reload.
- [ ] **H09** Lag tre korte, frivillige køyreturar med ulike mål og varierte vegar. Godkjenningsport: Alle tre kan startast, avbrytast og fullførast.
- [ ] **H10** Sikre recovery frå avbrot under last, BTAU, kopling og dialog. Godkjenningsport: Ingen tapt framdrift eller duplikatbelønning.

## I – Yting og stabilitet
Prioritet P0/P1. Avhengnader: Start profilering etter A01; optimalisering etter B–H. Relevante filer: town-world-32.mjs, main-33.mjs, gameplay-view-250.mjs, rendering/LOD.

- [ ] **I01** Mål frametime, draw calls, renderers, CPU/GPU-indikatorar og minne per sone. Godkjenningsport: Baseline for SafeHouse, sentrum, BIR, fjell og natt.
- [ ] **I02** Identifiser kostnad ved tusenvis av renderers; slå saman statisk geometri der trygt. Godkjenningsport: Målbar reduksjon i draw calls, same synlege innhald.
- [ ] **I03** LOD og culling av fjerne detaljar, trafikk og dekor. Godkjenningsport: Ingen bortfall av kollisjonsobjekt eller kritiske skilt.
- [ ] **I04** Optimaliser skuggar og lys etter kvalitet; hysterese for adaptive steg. Godkjenningsport: Ingen kvalitetspumping; stabile frame times.
- [ ] **I05** Reduser DOM-oppdateringar og layoutmåling når data ikkje endrar seg. Godkjenningsport: HUD profilerast før/etter; ingen tap av navigasjon.
- [ ] **I06** Avgrens kartteikning, rutesøk og NPC-animasjon til nyttig frekvens. Godkjenningsport: Rute reagerer raskt; stillstand gir mindre arbeid.
- [ ] **I07** Set realistisk mobilkvalitet som startprofil, med manuell overstyring. Godkjenningsport: Lagra val; ingen automatisk oppgradering mot brukarval.
- [ ] **I08** Test minne og ressursfrigjering ved gjentekne modusbyte. Godkjenningsport: Ingen ukontrollert vekst etter 20 overgangar.
- [ ] **I09** Sikre state, lyd og input etter tab-suspend og nettutfall. Godkjenningsport: Trygg gjenopptaking utan akselerasjon eller tapt tur.
- [ ] **I10** Mål fysisk mobil-FPS og frametime på S24 eller tilsvarande. Godkjenningsport: Mål: stabilt 30 FPS ved balansert kvalitet; rapporter reelt resultat, ikkje CI som mobil-FPS.

## J – Integrasjon, test og publiseringsport
Prioritet P0. Avhengnader: J01 tidleg; J02–J10 etter A–I. Relevante filer: GitHub Actions, living-browser-34.mjs, testartefaktar.

- [x] **J01** Opprett reproduserbar testmatrise med seed, SHA og viewport. Godkjenningsport: Alle testresultat sporbare til kandidat.
- [ ] **J02** Køyr eksisterande unit- og integrasjonstestar utan å svekkje assertar. Godkjenningsport: Alle kritiske testar grøne.
- [ ] **J03** Køyr oppstart med ekte nettverksavhengnader og blokkert primær-CDN. Godkjenningsport: Fallback og feilmelding verifisert utan mock av feilpunktet.
- [ ] **J04** Ta faktiske gameplay-skjermbilete i alle åtte viewportar. Godkjenningsport: Start, fri køyring, navigasjon, NPC, BIR, revers og BTAU dokumentert.
- [ ] **J05** Køyr programmatisk overlapp- og hit-target-test for alle HUD-tilstandar. Godkjenningsport: Ingen kritiske overlapp, clipping eller utilgjengelege handlingar.
- [ ] **J06** Køyr 20 min deterministisk fri tur og minst tre komplette oppdrag. Godkjenningsport: Ingen ukontrollert stopp, datatap eller lås.
- [ ] **J07** Køyr Plug & Pray, BTAU og Load Master tur-retur med manuell touch. Godkjenningsport: Presisjons- og lastkontraktar grøne.
- [ ] **J08** Samanlikn baseline mot kandidat med objektive tal og faktiske skjermbilete. Godkjenningsport: Rapport med før/etter, ikkje oppdikta prosenttal.
- [ ] **J09** Gjennomfør fysisk mobilprøve og manuell visuell vurdering av kjøreglede. Godkjenningsport: Brukarfeedback eller eksplisitt ikkje verifisert; ikkje simuler bestått.
- [ ] **J10** Stopp ved publiseringsport; dokumenter SHA, opne avvik og rollback. Godkjenningsport: Ingen merge/deploy før godkjend port og eksplisitt publiseringsordre.

## BIR WORLD — porten er skiljet
Innanfor porten skal spelet kjennast som eit anna spelmiljø, ikkje eit by-HUD med ei ekstra boks. Overgangen er saumlaus innanfor eksisterande verd: same bil, Tanja, last, fysikk og lagring. Gratisdelen (ombruk, farleg avfall, EE, plast, papp/papir) og containerrekkja (stein, trevirke, impregnert, store gjenstandar, rest, hage) står uendra i eksisterande rekkjefølgje. Berre offentleg køyresløyfe; ingen køyring bak containerane. Ingen oppdikta faktiske BIR-prisar; spelpoeng er fiktive. Kjeftskala 0–5 og belønning for kvalitet, ikkje fart. BIR kan testast isolert, men inngår i same samla byggjekø.

## K – BIR WORLD – gjennom porten til ei anna verd
Prioritet P1 (sikker state og data P0). Avhengnader: A, B, C, G03. Gjenbruk bir-20.mjs, bir-staff-22.mjs, main-33.mjs, load-bridge-75.mjs, cargo-bed-85.mjs, city-session-86.mjs og eksisterande sorteringsreglar.

- [ ] **K01** Implementer faktisk portpassering med retningsbestemt trigger og tilstand outside/approach/inside/exit; ikkje berre nærleik. Godkjenningsport: Køyring forbi porten aktiverer ikkje BIR; inn/ut med begge køyretøya korrekt.
- [ ] **K02** Ved passering: kort filmatisk overgang til eigen BIR WORLD-presentasjon med industriell grøn, gul og mørk profil, eige lydmiljø og velkomstskilt. Godkjenningsport: Same kontinuerlege 3D-verd og last; ingen ny lasting, teleportering eller tap av input.
- [ ] **K03** Bygg ein tydeleg grafisk kontrast: eigen material-, lys-, skilt-, asfalt- og containerprofil innanfor porten. Godkjenningsport: Faktiske skjermbilete frå port, hall, containerrekkje og utgang viser tydeleg skilnad frå Fjordbyen.
- [ ] **K04** Eige BIR-HUD med stasjonsnummer, neste stopp, attverande bos, framdrift og kjeftstatus; skjul byinfo. Godkjenningsport: Ingen overlapp i åtte viewportar; fart og kritiske kontrollar synlege.
- [ ] **K05** Byt til lokalt anleggskart med hall, gratisdel, seks containerar, kø, inn/ut og sperra driftsareal. Godkjenningsport: Alle 11 eksisterande stasjonar og lovlege ruter synlege.
- [ ] **K06** Eigne farge- og symbolkoda stasjonsnummer i 3D, kart og UI; synleg leiing til neste relevante mottak. Godkjenningsport: Same ID og namn i alle flater; ikkje berre farge.
- [ ] **K07** Mjuk kameraføring ved innkøyring og parkering, nærare Tanja og anlegget; valfri manuell kamera. Godkjenningsport: Ingen automatisk flytting av bil eller hengar; presisjonskontroll bevart.
- [ ] **K08** Vis parkeringslomme og korrekt framkøyringsretning; aktiver lossing først når riggen står trygt. Godkjenningsport: Ingen lossing i fart eller frå driftsarealet.
- [ ] **K09** BIR-Berit, Roger, Container-Arne og Sorterings-Sissel får rollebaserte situasjonsmeldingar og synleg arbeidsaktivitet. Ved porten står Hundrelapp-Håkon, intenst blid betalingsansvarleg. Fast spelpris 100 kr; smålass kan vanlegvis prutast til 0 kr. Hurtigbetaling eller kort frivillig prut; éin kvittering per besøk, ingen ekte betaling. Godkjenningsport: Ingen tvungne dialogar i køyring; relevant rettleiing når spelaren stoppar.
- [ ] **K10** Ved utpassering: vis kort leveringsresultat, fas ut BIR-HUD og returner til Fjordbyen med same turstate. Godkjenningsport: Ingen duplikatbelønning, lasttap eller fastlåst kamera ved gjentekne besøk.

## L – BOS DELIVERY – lossing som spelmekanikk
Prioritet P1 (sikker state og data P0). Avhengnader: K, H03, H08. Gjenbruk bir-20.mjs, bir-staff-22.mjs, main-33.mjs, load-bridge-75.mjs, cargo-bed-85.mjs, city-session-86.mjs og eksisterande sorteringsreglar.

- [ ] **L01** Bruk eksisterande objekt-ID, massar, pose, kategori og sikring frå Load Master som autoritativ leveringsmanifest. Godkjenningsport: Ingen parallell bosdatabase; identiske ID-ar og totalmasse ved innkøyring.
- [ ] **L02** Vis kva som faktisk ligg på Tanja i interaktivt lossingspanel med synleg attverande last. Godkjenningsport: Alle objekt kan veljast; 3D og panel samsvarar.
- [ ] **L03** Opne lossing via eit trykk når riggen står ved stasjonen; eige høgkvalitets lossingsgrensesnitt. Godkjenningsport: Ingen ekstra navigasjonssider; trygg retur til køyrevisning.
- [ ] **L04** Slepp/sikring: eitt enkelt klargjeringsgrep ved parkert rigg kan løysa nett og relevante stroppar og opna karm; vel objekt og lossa i fysisk mogleg rekkjefølgje. Godkjenningsport: Blokker fysisk utilgjengelege objekt og lossing i fart; inga detaljert stroppesimulering mellom mottaka.
- [ ] **L05** Dra eller trykk valt bos til synleg mottak; korte, stiliserte losseanimasjonar og tydeleg respons. Godkjenningsport: Same handling støttar touch og tastatur; ingen objektforsvinning før stadfesta levering.
- [ ] **L06** Kontroller fraksjon mot eksisterande sorteringsreglar; skil farleg avfall, EE, ombruk og øvrige kategoriar. Godkjenningsport: Rett kategori godkjend; feil blir registrert utan å miste objekt.
- [ ] **L07** Oppdater attverande masse, balanse og synleg last etter kvar godkjend lossing. Inne på BIR: køyr direkte til neste mottak etter enkel karmkontroll; ingen ny Load Master eller individuell sikring mellom stasjonane. Før utpassering: full kontroll berre om last står att; tom hengar treng enkel avreisekontroll. Godkjenningsport: Manifest, fysikk og render er samde; ingen negativ masse; intern rørsle er avgrensa til offentleg BIR-sløyfe og eksisterande BIR-fartsgrense.
- [ ] **L08** Ruteplanlegg berre relevante stopp for ordinært oppdrag, men bevar eksisterande 11-stasjonars treningsrunde. Godkjenningsport: Ingen tvungen full runde ved éin fraksjon; treningsmodus framleis tilgjengeleg.
- [ ] **L09** Støtt feilretting, angre før stadfesting og forsvarleg avbrot/reload midt i lossing. Godkjenningsport: Ingen dobbel levering eller dobbel belønning ved gjentekne trykk.
- [ ] **L10** Køyr komplette blandingslastar med hageavfall, tre, sykkel, grill, papp, EE og andre eksisterande objekt gjennom BIR. Godkjenningsport: Alle relevante kombinasjonar testa mot same bossystem; rapport med uavklarte fraksjonar.

## M – BIR KJEFT – spelglede, feedback og sluttresultat
Prioritet P1 (sikker state og data P0). Avhengnader: K, L; før J02–J10. Gjenbruk bir-20.mjs, bir-staff-22.mjs, main-33.mjs, load-bridge-75.mjs, cargo-bed-85.mjs, city-session-86.mjs og eksisterande sorteringsreglar.

- [ ] **M01** Formaliser eksisterande 0–5-stjerners kjeftsystem som éin felles state for besøket. Godkjenningsport: Same score i HUD, dialog og sluttrapport; 0 er ingen kjeft, 5 er maksimal kjeft.
- [ ] **M02** Gi kjeft for faktisk feilfraksjon, ulovleg driftsveg, farleg lossing og brot på anleggsreglar; ikkje for manglande individuell re-sikring under roleg intern forflytting. Ikkje tilfeldig straff. Godkjenningsport: Kvar reaksjon har konkret dokumenterbar årsak og terskel.
- [ ] **M03** Gi ulike reaksjonar frå BIR-personalet: mild rettleiing, tørr humor, strengare gjentakingsreaksjon. Godkjenningsport: Reaksjonar passar rolle og feil; ikkje personangrep.
- [ ] **M04** Vis kjeft som kort animert feedback med stjerner, kort tekst og eventuelt lyd; navigasjon og kontrollar blir ikkje blokkert. Godkjenningsport: Ingen repetisjonsspam, ingen skjult bremsefunksjon.
- [ ] **M05** La korrekt sortering, god parkering og effektiv arbeidsflyt gje positiv feedback utan å oppmoda til fart. Godkjenningsport: Poeng premiar kvalitet, ikkje farleg tempo.
- [ ] **M06** Gi moglegheit til å retta sorteringsfeil og få nyttige råd utan å bli sitjande fast. Godkjenningsport: Alle ordinære feil kan rettast eller avbrytast med bevart manifest.
- [ ] **M07** Lag særskilde BIR-spelvariantar: perfekt sortering, blanda last og stressfri runde; ikkje endre hovudreglane. Godkjenningsport: Tre modus med ulike mål, same bos- og stasjonsmotor.
- [ ] **M08** Sluttskjerm ved utgang: levert mengd, korrekte fraksjonar, feil, kjeft 0–5, poeng og kort kommentar frå Tanja. Godkjenningsport: Score kan reknast att frå loggen; null dobbeltregistrering.
- [ ] **M09** Lagre lokale rekordar per variant og eige besøkssamandrag; vis ny rekord diskret. Godkjenningsport: Reload, reset og fullføring gir korrekt state.
- [ ] **M10** Full BIR WORLD-revisjon av inn–kø–park–loss–kjeft–ut, også feil og avbrot. Godkjenningsport: Minimum tre komplette blandingslastbesøk, 11-stasjonsrunde og fire avbrotsscenario; faktiske skjermbilete; fysisk mobiltest framleis eigen port.

## Checkpoint
Checkpoint 01 — implementering, ikkje godkjent sluttstatus.
- A01: fullscreen-exit + CDP normal vindauge før viewport-endring. CI att.
- A03: reelle oppstartssteg og versjonert feilvisning. Kald/reload QA att.
- A04: byte-identitetstest mot original diplomlogo. CI att.
- A10: lesbar checkpoint-ID i innstillingar/diagnostikk; eksakt SHA i QA-metadata, releasekopling att.
- B02/J01: åtte viewportar og SHA/run/browser-metadata; CI att.
- B07: hysterese for kontaktinfo. Browser-test att.
- C03: avstand også under 12 m. Full manøvertest att.
- I01: rullande frame-time p50/p95, draw-call-statistikk i diagnostikk; sonebaseline/fysisk mobil att.
- K01: isolert porttilstandsmotor og einingstest, ikkje integrert i gameplay; avhengnadsportar B/C/G03 att.
- Alle boksar står opne til faktisk godkjenning. Neste: CI-resultat; A02 Pages-smoke; A05–A09; B01 og resten etter avhengnadsplan. Publiseringsport: STENGD.

### Checkpoint 02
- Verified checkpoint 01: WELTBAU 46739226529 all three jobs green; A01, A04, B01/B04 (measured five HUD zones/turn cue, eight formats), J01 (matrix + build trace) marked verified for stated scope. B02 remains open because critical controls outside measured zones still need hit testing. C03 near-turn unit test green, wider hysteresis remains. K01 pure gate unit test green, live integration not yet. Legacy world-10 run 46739210907 failed forward speed with controls.gas=0; added focus/resize settlement before new input, not weakened assertion. Actual cause not confirmed.
- A05/A06: live actual Tanja model as title hero via existing camera viewport; initial jack-down preserved; no fake photo/second world. Test camera restoration, logo identity and menu. Visual composition and all four viewports need verification.
- B05: priority-aware notice state integrated, selected critical/social callers classified; full contextual audit remains.
- K05/K06/L08 independent foundation: canonical BIR station map projection/numbering + relevant-stop selector; not wired to gameplay, no route claim or actual cargo mutations. The existing public-area predicate is not a road graph. Integration remains gated by B/C/G03 and manifest work.
- Next: verify new CI, A02 live smoke, A05/A06 visuals, A07–A09 and remaining B/C dependencies. No production change.

### Checkpoint 03
- Checkpoint 02 WELTBAU 46743815280 and Fjord Drive 46743803801: 7/7 jobs green. Actual title hero camera, original identity, coupling, legacy input and full browser suite passed; visual aesthetic/manual phone review still open.
- K01/K02/K04/K05/K06/K07: first live integration of portal state, industrial HUD, local numbered map from canonical paths and building footprint, closer default camera. Both car/trailer references must cross the portal; no cargo/position mutation in production. Existing 11-station round retained. Active city mission is not replaced. BIR large map, load interaction, score, sound/material pass and full actual drive remain open. Loopback fixture proves rendered transition with synthetic poses, not a full actual drive; candidate CI pending.
- No additional full-order checkboxes closed because full acceptance criteria (including manual visuals and all BIR states) not yet verified. Next: CI, route and loss-manifest contracts, K/L/M after remaining dependencies. No production deployment.

### Checkpoint 04
- L01/L04/L06/L07/L09, M01/M02/M05/M06/M08: deterministic delivery reducer and ledger replay based on immutable approved Load Master manifest. Each station uses canonical BIR ID; explicit original mission overrides, unmapped fractions blocked. Stopped public rig and station validated, open gate/net/group/item restraint actions, topological unloading, duplicate rejection, fault/kjeft 0–5 and quality-only scoring. Derived partial mass uses canonical chassis model and is explicitly NOT road-approved. Tests cover mixed manifests, wrong station, repeat tap, support, mass conservation, replay and unknown categories. CI pending.
- L02: live BIR cargo manifest panel reads current loadedProfile; display only. No change to existing reward or mission completion; live per-object removal and persistence deliberately not enabled. Blockers: city-session-86 requires original full manifest on resume, original garden and ombruk lack sort metadata, library glass/metal/textile lack dedicated canonical stations; partial securing and final delivery transaction must be integrated before allowing live removal. Game-only legacy sort mappings are design choices, not official classifications.
- Next: verify QA, expand canonical sort coverage, integrate original profile + ledger into city-session snapshot/restore and re-safety workflow; connect station controls and authoritative 3D removal only after these contracts pass. No new full-order checkbox closed, no deployment.

### Checkpoint 05
- L01/L04/L06/L07/L09: city session record now supports optional replayable delivery events bound to actual BIR unload step and same run token, while preserving original full approved profile. Replay rejects tampered event ordering/token. No separate credit/XP record. Main forwards optional ledger and clears on completion/cancel. Live mutations remain disabled; no claim of full resume integration until 3D/controls and recheck state connected.
- Added recheckRemaining adapter: reconstructs exact remaining mission objects from original Load Master definitions, places via existing geometry/stack engine, reconstructs chosen restraint and gate/net/group, calls existing issues/drivingProfile. Rejects delivered IDs, unsupported missions and unsafe/invalid geometry. No automatic reapproval or changed limits. User choices for repacking/retension remain to be wired. Stricter net-before-gate and finite pose checks. Actual approved ombruk fixture and session replay tests; current CI pending.
- Manifest now lists relevant canonical stations; no fake parallel cargo store. Checkpoint 04 geometry/unit job passed when checked; full browser jobs still running. Next: actual station controls with atomic commit/rollback and explicit recheck UI; add garden/multi-fraction road scenario and final transaction. Publication gate CLOSED.

### Checkpoint 05B — forenkling etter brukarval
- BIR WORLD er ein spelmodus, ikkje ei repetert lastesikringsprøve. For intern forflytting: enkelt klargjeringsgrep/avslutt lossing, karm i transportstilling og eksisterande fartsgrense. Ingen krav om nye stroppar eller Load Master etter kvart objekt eller kvar stasjon. Same fysiske lastemasse, topplastavhengnad og sorteringskontroll.
- Ny ren policyfunksjon skil anleggskøyring frå retur til offentleg veg. Ho kan nyttast som posisjonsport i den seinare live-integrasjonen. Intern tillating gjeld berre begge riggreferansane innanfor faktisk offentleg BIR-område, ikkje driftsstripa. Ved utpassering skal attverande last framleis gjennom eksisterande recheckRemaining. Tom last treng berre enkel karm-/ekvipasjekontroll. Ingen ekstra kjeft for laus individuell stropp i intern modus. Dette er fiktive spelreglar, ikkje instruksar for verkeleg BIR.
- Ingen live aktivering av per-objekt lossing i denne commit. Test og seinare gameplay-integrasjon att. Publiseringsport stengd.

### Checkpoint 06 — Hundrelapp-Håkon
- Character added to active town-npc-32 staff at entrance-side work zone. Name chosen provisionally. New pure cashier reducer with warm intense smalltalk, immediate 100 game-kr option, one optional bargaining attempt; small load provisional <=50 kg and <=3 objects, deterministic ~80% discount per durable visit token. Unknown cargo not assumed small. No reward for repeated reload or payment, one receipt per visit. Unit tests for thresholds, rates, duplicate receipts and fast exit.
- Integration still required: bind visit token and receipt atomically to existing city economy/session, dedicated port payment UI, real gate/queue interaction, no actual monetary transfer. Active NPC placement, gate dialogue and payment UI not browser-verified; no deductions implemented. K09/M03/K10 remain open; no publish.

### Checkpoint 07 — portbetaling
- BOS DELIVERY 304/305 passed in run 46753943725. Travel policy fixture failed at first assertion; retrieved branch fixture already contains gateClosed=true, contrary to preliminary diagnosis. Added explicit input and diagnostic; original failure not yet confirmed resolved.
- Dedicated real HUD cashier panel on directional gate entry, optional quick payment and bargaining. Receipt replay tied to visit, atomic city record stores fee and economy. Credits charged when available, shortfall deferred to future earned credits. Unpaid visit cannot use BIR training or city unload, default payment on exit/reset. Nonmodal panel disables actions while moving; no physical barrier yet, dialogue appears just after both references cross. New unit/browser test; production unchanged.
### Checkpoint 07B — brukarval: berre humor
- Supersedes checkpoint 07 economy rules. Håkon's 100/0 kr is pretend dialogue and a cosmetic receipt only. No currency debit, debt, future deduction, mandatory payment, blocked delivery or automatic exit charge. Gate dialogue visible near portal, can simply drive on. Existing save snapshots ignore obsolete birAccount; no historical refund inferred. Candidate only. Updated replay and browser assertions. Tests pending.

### Checkpoint 08 — FLOW / one-touch delivery
- Actual CI diagnosis 46755059536: fixture duplicate z key omitted trailer tz; fixed. 304/305 still passed. No weakening of pose checks.
- Supported original BIR Load Master missions now use per-object touch actions while stopped at canonical station. One click prepares/releases, validates sort/support, removes actual object and closes gate in replayable ledger. Actual 3D model and remaining kg update from ledger; next available station automatically becomes navigation target. No economic gate penalty. Role-specific feedback and 0–5 kjeft. Original city mission completes through existing reward path with verified last station; old one-click full unload blocked for supported profiles. Persist before visual mutation; reload renders remaining objects.
- Internal transfers: no repeated securing, existing 15 km/h limit; partial loads after first action must finish delivery before leaving the public BIR area in this candidate. This intentionally avoids claiming road approval for partial cargo; alternative partial departure via Load Master recheck remains open. No 3D drag/animated toss yet. Existing full approved profile retained in storage. Partial transfer uses existing arcade speed/weight path, not approved road dynamics. Browser tests extend both garden/ombruk handoff to per-object delivery and reload; station arrival fixtures are synthetic, full driven journey/manual phone test outstanding. No deployment.

### Checkpoint 09 — PORTAL FLOW
- FLOW 308 unit test passed in 46755652996, all four ordinary Fjord Drive QA jobs and pedal safety passed. WELTBAU geometry job stopped at second duplicated coordinate in 305B fixture; outside trailer tz repaired, not validation weakened. Load handoff still in progress when checked.
- Directional approach: Håkon's fictional fee greeting starts before portal, same visit token retained on entry; driving compact view, optional dialogue when stopped. Directional crossing still controls BIR profile. Short nonmodal portal banners; camera distance/height/FOV smoothly blend and existing audio transitions to quieter wind, subtle industrial hum (sound setting respected). Full map now draws actual local BIR map and 11 stations + exit, not city map. Automatic station route remains priority during loaded delivery.
- Last successful BIR mission delivery keeps existing award path but replaces blocking story outro with brief result and automatic exit route; cosmetic exit summary persisted with city session, never grants reward. At actual exit clears report and resumes city HUD, shows brief result. Training route uses exit goal too. Added unit tests and actual browser assertions for early token, local map, and nonmodal completion. Full driven loop and actual mobile experience remain unverified; no 3D tap picking or unload animation in this checkpoint. No production deployment.

### Checkpoint 10 — ELGOPATEN (priority override)
- Replaced original box-only animal with articulated procedural 3D moose: shoulder hump, muzzle, antler palms and tines, ears, eyes, four articulated legs, hooves, head nod and stamping gesture. One actor, original population unchanged. Safe roadside patrol generated with actual world-clear predicate; no pursuit, contact rewards, or automatic friendship. Directional speed/proximity reaction, calming at distance, retreat on too-close approach; friends still respect space. Nonblocking contextual Tanja messages, map pin when visible. Existing chapter 19 and unlock order preserved, actual restored sign prop at Gardane tied to installation step and garage save. Actual friend flag remains awarded by existing chapter; no skip or extra points.
- Pure logic regression and actual world model component assertion added. Existing encounter placement, visuals and full chapter journey still need browser QA; no publish. Prior BIR work remains on candidate branch.

### Checkpoint 11 — konfirmasjonsbiletet og passasjer-Elgopaten
- Brukarens historie: Rolf trudde elgen var utrydda og skrudde ned skiltet, som var Elgopaten sitt konfirmasjonsbilete. Elgopaten finst nemleg. Existing chapter 19 preserved; revised all five mission labels, intro, resolution quiz and outro. Added bow-tie detail and named confirmation portrait plaque on restored 3D sign.
- After real earned friendship, optional invitation while parked near the animal in free drive, empty coupled Tanja, no camping/active cargo job. Existing single articulated actor reparents to actual Tanja root and folds legs for a seated companion pose. No duplicate animal, straps, net, cargo mass or reward. Removed riding actor from road obstacles and map markers. Nonmodal ride banter and parked exit; other work modes return him to a clear spot. Ride itself is session-only; earned friendship remains persistent. Fictional game mechanic only. No actual animal transport guidance.
- Unit and actual render/browser checks added; browser fixture grants friendship only on local QA, not public build. Visual pose and complete campaign not yet verified. No publish.

### Checkpoint 12 — kommunal handbok for påboden tilhengjarvask og spa
- Reworked original final chapter story:rolf, retaining all six locations, step kinds, chapter order and IDs for compatible saves. Existing live wash demonstration retained. Benzen stage 4 now has its own actual story task: select extra soft brushes, extra foam soap and deliver study. Final Rådhuset stage 5 adopts handbook. New six-paragraph fictional handbook unlocked through existing story star, viewable from completion and Benzen's existing shop. No extra economy, mandatory maintenance interruptions or real legal requirements. A future actual wash-assistance service remains a study in the story, not an implemented spa simulator.
- Updated generic campaign regression to use taskFor on all steps, plus final chapter regression. Existing saved final chapter past stage 4 not forced back. CI pending; candidate only, no publish.

### Checkpoint 13 — FIRST PLAYTHROUGH release review
- Baseline checkpoint 11 (4df9e58): all seven jobs green, including actual companion attachment and real approved 75/123 kg load drives, BIR delivery/reload and reward with synthetic arrival fixtures. Checkpoint 12 geometry/unit suite green; full browser jobs still pending at time of review.
- New loopback-only campaign audit runs against actual rendered-world target list and canonical road graph, isolated fresh progression, real task/mission reducers, actual Load Master approved fixtures for both supported cargo chapters, BIR item ledger and snapshot/restore at each step/item. Checks all 20 unlocks, 60 stars and handbook unlock, route reachability and no duplicate completion. No live save mutation. This is a synthetic-arrival audit, NOT a full continuous road playthrough. Logs/artifact capture per-chapter results. Also persist each narrative choice immediately.
- Open release gates: exact candidate QA including new audit; physical Samsung touch performance, continuous actual chapter journey, visual screenshot review. Source review: world BIR posted speed is 25 km/h, previous 15 km/h internal-transfer policy not wired to live cap. No unrequested speed change here. Original 130-item improvement backlog still open; first-playthrough gate does not imply all improvements done. No merge/publish.

### Checkpoint 13B — RC1 preflight
- Source review found two reverse steps would fail due to synthetic pose (trailer 4.8 m from target). Fixed test fixture to place trailer reference on target, preserve actual ready() threshold, assert readiness for every synthetic arrival. Added fast Node preflight against canonical engineered road paths and actual facility/destination definitions. Retains rendered-world audit and full regression; no gameplay changes. No publish.

### Checkpoint 13C — PERFECTION / first playthrough polish
- Actual RC1B WELTBAU failure: Group garden fixture asserted optional group rig; existing successful pilot does not require it. Retain real approved profile, individual secure modes and all final checks. Corrected test only.
- Visible RC1C version label replaces misleading WELTBAU 1.0. Compact driving dashboard, short-screen wheel/pedal height limit, smaller map, higher contrast speed, suppress redundant normal automatic state while retaining release/brake warning. Idle BIR panel compact during driving; active delivery and stop interactions retained. No changes to drive physics or academy UI. Added actual viewport primary control/instrument collision checks to existing eight-layout matrix. No claim of physical device verification. New exact SHA QA required. Publication gate closed.

### Checkpoint 13D — whole game perfection review
- Whole game source and QA coverage review: PERFEKSJONIST-316.md. Add standalone Plug & Pray and Load Master workflows on candidate PR. Correct silent ledger-drop risk, preserve prior valid snapshot on failure; confirm intentional destructive reset/cancel; guard passenger ejection on rejected hitch/load requests. Actual browser confirmation regression. No physics changes. Exact candidate evidence pending; do not publish.

### Checkpoint 13E — bilspelfantasten / DRIVE FEEL
- RC1D all nine required jobs passed; full campaign actual target audit 101 routes / 39412 m / 81 restores / 60 stars. See FIRST-PLAYTHROUGH-GATE.md.
- Ordinary coupled forward chase only: reduced lateral camera offset as pace rises, symmetric bounded turn-look offset from actual wheel angle and speed, shorter look in curves, compact central BIR composition, respects reduced-motion for extra FOV and turn lead. Existing camera modes, tunnel, reverse, Academy and Plug & Pray remain unchanged. Stylised EV audio uses achieved driveDemand, speed and load, not raw pedal effort at speed cap. Existing road/wind/BIR audio, mute and pause preserved. No physics or speed changes, no new game features. Unit bounds and symmetry tests added to actual workflow. Device feel not yet assessed; retain green RC1D as fallback. No publish.

### Checkpoint 13F — CLEAR DRIVE
- Fixed RC1E negative-zero camera assertion at source; unchanged bounds. Real city distance accumulated per accepted 60Hz physics step, no fake estimates, no academy/teleport mileage; persistent total and session trip. Compact speed/gear/limit/ODO/TRIP cluster. Lower conversation dock with latest reply and optional transcript; all existing choices and mission gates retained, camera menu selected mark and outside dismissal. Driving UI is visually suspended during paused conversation. Added distance regression and actual browser checks for compact dialogue at 693×320, 360×640, 924×428 and actual driven distance. No change to physics, existing plot, or published version. Exact candidate QA required.

### Checkpoint 13G — CONVERSATION
- 29 authored opening exchanges; Berit first encounter has three distinct direct responses, real follow-ups and alternative reactions. Primary reply view excludes unrelated small talk and topic changes. Explicit contextual follow and transition back to topic, not stale answers. Actual Rolf elg/handbook state and Berit remaining delivery context. No external AI or costs. Existing NPCs, story tasks, topic and branch counters preserved. All-profile 261-path regression now in candidate workflow; browser tests primary choices, alternate and separate topics. Short landscape HUD steering clearance adjusted from actual RC1F failure at 844×390, no relaxation of collision test. No publication, exact tests pending.
