# GTanjA 6 – BIR CITY: lokal speltest

Dette er ikkje ei ny utgåve. Testgrunnlag: `7b5636afa2a1595205f57f2ca48de24b6d6ac2a6` frå `bir-city-development`. Den tidlegare QA02-førehandsvisinga på `main` er ikkje denne revisjonen.

## Køyr frå ei separat mappe

```sh
git clone --branch bir-city-development https://github.com/tibraxTIMB/GtanjA.git gtanja-speltest
cd gtanja-speltest
git switch --detach 7b5636afa2a1595205f57f2ca48de24b6d6ac2a6
git rev-parse HEAD
python3 -m http.server 8743 --bind 127.0.0.1
```

På Windows med Git og Python 3 kan siste kommando køyrast som `py -3 -m http.server 8743 --bind 127.0.0.1`. Opna [den lokale spelmenyen](http://127.0.0.1:8743/preview-ow3/weltbau.html?entry=menu) i ein nettlesar med WebGL, på same maskin som serveren. For TV, bruk PC-en med TV som skjerm. For fysisk telefon må ein ha ein godkjend lokal serverveg til PC-en; telefonen si loopback-adresse når ikkje PC-en. Ikkje legg testen ut offentleg.

Spelfilene ligg i arbeidskopien, men 3D-oppstart hentar PlayCanvas 2.8.0 frå jsDelivr eller unpkg. Lagring er knytt til nettlesarprofil og adresse/port. Bruk ein eigen testprofil, og hald adressa fast for omstartstesten. Bruk denne menyinngangen, ikkje rotadressa, `christmas-preview.html` eller `release=christmas`. Test verkstadane frå spelet når last og retur skal kontrollerast.

## Test i denne rekkjefølgja

1. **Oppstart og fri køyring:** Frå ny lagring, køyr ut frå SafeHouse, sving og stopp. Du skal kunna køyra utan eit påtvinga BIR-oppdrag. Lukk og opna på same adresse; framdrifta skal vera bevart. Vel så eit kort oppdrag og kontroller ruta, parkeringa og ferdigmeldinga.
2. **Mobil i landskap:** Hald og slepp styrepilene og prøv både framover og rygging. Veg og ryggjebane skal vera synlege utan at ruta blir uforståeleg. Prøv telefonen i rørsle og ved stopp.
3. **BTau, Plug & Pray og Load Master:** Rygg inn i øvingsruta med vanleg fart og presisjonsfart. Sveiv, klem, kople på kula og stadfest låsekontrollen med OK. Plasser og sikre last i Load Master; øvingslast skal ikkje endra byframdrifta, medan godkjend oppdragslast skal følgja oppdraget.
4. **To fysiske handkontrollar:** Med PC/TV, kople frå den aktive kontrollen under køyring og i ei tidsstyrt lasteøkt medan reservekontrollen står tilkopla. Køyring og lastetid skal pausa, og lasta liggja som før. Halden gass eller stadfesting på reservekontrollen skal ikkje ta over. Fortset med eit nytt medvite val.
5. **Kampanje utan testplassering:** For Camilla, hent teltutstyr, stenger og madrass, køyr tilbake og fullfør Campingbygging. Om du stoppar opp, noter stad, fart og trafikk; prøv brems/rygging eller «Manøvrer laus» ved stopp, og sjekk at last og oppdrag blir bevarte. For Elgopaten, fullfør forsoninga, køyr til elgen, ta han med, køyr vidare, stopp og prøv «Avslutt tur». Stadfest at elgen faktisk stig av. Eldre nettlesarevidens viser påstiging og minst 7 meter køyring etter testplassering, ikkje naturleg forsoning eller avstiging.

**Noter:** commit, eining og nettlesar, styring, ny/eksisterande lagring, første feilpunkt, forventa og faktisk resultat, eventuelt skjermbilete. Merk modelltest, faktisk nettlesar eller fysisk handkontroll; merk all testplassering og førehandssett framdrift.

**Sjekka i førebuinga:** Den feste revisjonen gav HTTP 200 for inngang, spelmodul, motorlastar, mobil-CSS og verkstadfiler. `node preview-ow3/playcanvas-runtime-test-249.mjs` bestod med testdoblar. Windows-kommandoen, 3D-oppstart, mobil, TV og fysisk handkontroll vart ikkje testa i denne runda.

### Lokal nettlesarregresjon for mobil

Køyr `tests/bir-city-mobile-browser.mjs` frå eit separat, reint arbeidstre med
Node, Playwright 1.56.1, PlayCanvas 2.8.0 og ein lokal Chromium. Installer
testpakkane lokalt med `npm install --no-save --package-lock=false --ignore-scripts playwright@1.56.1 playcanvas@2.8.0`.
Set `CHROMIUM_PATH` til den faktiske Chromium-binærfila og køyr
`node tests/bir-city-mobile-browser.mjs`. Testen brukar lokal HTTP,
ein ny nettlesarprofil og den uendra PlayCanvas-pakken i staden for CDN-trafikk.

På spelkoden `e00648be30d2b3e754ae7ae7e6ec592c3426e8e1` starta den direkte
BIR CITY-inngangen i Chromium 143 med programvare-WebGL. Kartet heldt seg ope
ved rotasjon frå 393×852 til 852×393; lukkeknappen kunne trykkjast og
biltoget flytta seg ikkje i kartet. Berøringskøyring fungerte før og etter
rotasjon, avbroten gassberøring gjekk tilbake til null, og hengaren sat på.
Dette er berre ein nettlesartest med simulert mobilskjerm og berøring, ikkje
fysisk telefon, kontroller, TV eller ein full kampanjegjennomgang.

På same spelkode bestod òg nettlesartesten for Elgopaten:
`CAMPAIGN_START=19 CAMPAIGN_STOP=19 CAMPAIGN_TRUSTED=1 CAMPAIGN_ELK_RIDE=1 node tests/stress-campaign.mjs`.
Testen førehandsutfylte kapittelprogresjonen og brukte testplassering ved
stoppa og ved påstiging. Den ekte invitasjonsknappen festa elgen på Tanja;
etter 16,57 meter køyring med tastatur var avstiging sperra i fart og fungerte
etter stopp. Dette stadfestar ikkje naturleg køyring gjennom heile oppdraget.

`node tests/bir-city-hitch-browser.mjs` prøver integrert Plug & Pray frå
startmenyen med simulert 852×393-skjerm og tastatur i Chromium. På
spelrevisjonen `92a3e494adb13742138a4a5ab434f6f2edaee51f` forsvann
rettleiing og sjekkliste frå nettlesarvisinga medan bilen rygga.
Avstandsvising og kamera-/lukkekontrollar vart ikkje skjulte, og
koplingsknappen var sperra i rørsle. Rettleiinga kom att ved stopp.
Testen brukte faktiske brukarhandlingar og ingen poseplassering; han
dekkjer ikkje eit heilt koplingsforløp eller fysisk mobilbetening.

**Camping-Camilla, delresultat med samanhengande køyring:** Den vanlege
`stress-driving.mjs` med `GTANJA_CAMILLA_FROM_CHECKPOINT=1`,
`GTANJA_CAMILLA_TRAFFIC_RECOVERY=1` og `GTANJA_CAMILLA_CLICK_RELEASE=1`
førehandsutfylte dei 11 førre kapitla, men brukte ingen poseplassering frå
SafeHouse eller under køyreetappane. Same spelkode som `92a3e494` nådde
Campingplassen etter 751,89 m og lasta teltutstyret via oppdragsknappen.
Festivaltrafikk blokkerte bilen både framme og bak etter 95,13 m på veg
til PimpMyTrailer. «Manøvrer laus» svinga hengaren 3,82 m utan å flytta
bilen eller auka teljaren for køyrd distanse; last, kopling og mål vart
bevarte. Vogntoget køyrde deretter 741,16 m til PimpMyTrailer og tok med
teltstengene. Testføraren styrer med spelet sin motor og køyrerute;
dette delresultatet åleine stadfestar ikkje siste last, retur eller fullføring.

**Camping-Camilla, isolert returtest:** Set dessutan
`GTANJA_CAMILLA_RETURN_FIXTURE=1` for å prøva returen utan å køyra dei førre
etappane om att. Startpunkt og oppdragssteg før madrasshenting blir då sette
av testen. I Chromium vart madrassen henta med den vanlege knappen.
Vogntoget køyrde 312,59 m til Campingplassen utan vidare testplassering
eller berging. Feil svar vart avvist; rett rekkjefølgje fullførte oppdraget,
leverte lasta og opna Professor Pål. Dette supplerer den samanhengande
utreisa ovanfor; det er ikkje bevis for heile kapittelet i éi køyring.

**Load Master, TV-layout med simulert Xbox-handkontroll:** Chromium 143
med programvarerendering køyrde `tests/stress-driving.mjs` på
`a963e1e149fadeee9d6f5547c11ce6853501108e` med
`GTANJA_LOAD_PAD=1 GTANJA_TV_LAYOUT=1` (1280 × 720).
Frå tittelskjermen opna handkontrollen TanjaTetris utan mus eller tastatur.
Alle sju gjenstandane vart plasserte og lasset godkjent (965 poeng);
returen til Fjordbyen bevarte startposisjonen og koplinga.

Med `GTANJA_LOAD_PAD_TIMED=1` i ei eiga køyring fraus klokka då
handkontrollen vart kopla frå. Tilkopling med A halde inne starta ikkje
klokka; slepp og eit nytt A-trykk heldt fram øvinga. Begge køyringane
gjekk ut med kode 0. Fysisk handkontroll og TV er framleis ikkje testa.

**Plug & Pray, alle manuelle steg:** På `cc267811038ed74addc7fe65a51be6bf73664194`
bestod `GTANJA_HITCH_FULL=1 node tests/bir-city-hitch-browser.mjs` i
Chromium 143 (852 × 393, simulert berøringsskjerm). Frå tittelskjermen
var låsing sperra før innretting. Den lokale testhjelparen køyrde den
verkelege fysikken i faste tidsteg, utan å flytta vogntoget direkte.
Ved 2,76 cm avstand vart kopling, wire, straum og nasehjul fullførte
med dei vanlege trykkflatene. Første fråkoplingstrykk heldt koplinga
intakt, lukking avbraut stadfestinga, og to nye trykk kopla frå.
Den ordinære sikttesten bestod òg. Manuell innretting med handkontroll
eller fysisk mobil og sveiva i den separate verkstaden er ikkje testa her.
