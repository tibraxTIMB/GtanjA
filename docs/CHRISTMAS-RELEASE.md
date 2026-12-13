# CHRISTMAS RELEASE X01–X15

Frist: **20. desember 2026**. Budsjett: 0 kr. Dette er GTanjA sitt eige prosjekt.
Ingen endringar i GarasjeGym, publiseringsgreina, Pages eller release før eigaren har godkjent juleutgåva.

Arbeidsgrein: `christmas-release-x01-x15`. Opphav: `188bda3`.
Rotlenkja går til `fjord-drive`; dei siste Q-/landskaps-/oppstartsendringane ligg i `preview-ow3`.
Samanlikn med rotlenkja som referanse, og ha **éin** autoritativ inngang i sluttkandidaten. Ikkje bytt den offentlege rotlenkja i utviklingsfasen.

| Pakke | Prioritet og godkjenningskrav | Status |
| --- | --- | --- |
| X01 | Isolert arbeidsgrein, målt utgangspunkt, repeterbare testar og publiseringsport | Ferdig |
| X02 | Start: ny spelar kan køyra utan BIR-tvang. Lagret oppdrag er eit tydeleg val. Tilbake frå modusar går til rett meny | Ferdig (nettlesar) |
| X03 | Vegkøyring: styring, pedalar, brems/revers og overstyrbar feltassistanse i representativ fart | Delvis testa |
| X04 | Ut av grøfta: tre, autovern, terreng og bratte bakkar; enkel berging utan overraskande teleport eller tap av framdrift | Delvis testa |
| X05 | Mobil, tastatur og PS5: inngangar og menyar verkar, og input blir sleppt trygt ved pause og fokusbyte | Delvis testa |
| X06 | Oppdrag: tydeleg mål, neste handling, stor parkeringsmarkering utan sikthinder, synleg avslutning | To oppdrag verifiserte med testplassering |
| X07 | Kampanje: forståeleg inngang og kort visuell introduksjon til Tanja, bygda og Elgopaten | Attstår |
| X08 | BIR og Elgopaten: reelle samanhengande oppdragsløp frå start til belønning, inkludert avbrot og framhald | Kampanjeaudit passert, køyretest att |
| X09 | Vegnett og minikart: samanhengande ruter, forståeleg navigasjon og gode overgongar ved kryss | Attstår |
| X10 | Grafikk: verifiser fargar, lys, sikt, flimmer og lesbarheit med faktiske skjermbilete | Attstår |
| X11 | Academy, fri rygging, tilkopling, Load Master og radio: verne kjernemodusane; ikkje utvida dei på kostnad av køyreglede | Attstår |
| X12 | Lagring og robustleik: verifiser framhald, oppdatering, feil ved lasting og svak nettlinje | Attstår |
| X13 | Yting og lengre køyreturar: vurder på faktisk mobil og TV-oppsett om tilgjengeleg. Skil simulering frå maskinvaretest | Attstår |
| X14 | Frys funksjonar. Full regresjonsrunde. Før kjende avvik og førebu julegåvelenkje og reverseringsplan | Attstår |
| X15 | Kandidat med testbevis og stoppliste. Be om eksplisitt godkjenning. Ikkje publiser før ho ligg føre | Attstår |

## Publiseringsport

- Ingen kjende feil som stoppar oppstart, primær køyring, berging, hovudoppdrag eller trygg lagring.
- Ein ny spelar kan frå lenkja forstå menyen, køyra og fullføra eit første tydeleg oppdrag utan forklaring utanfrå.
- Rapporten skil automatiserte sjekkar, faktisk nettlesar og fysisk utstyr. Berre gjennomførte testar får grønt.
- Kandidat-SHA, opne feil og reverseringspunkt er dokumenterte før godkjenning. Ingen publisering som del av testarbeidet.

## Reproduser oppstartstesten

Frå repo-rota med Node 22 eller nyare:

```sh
npm_config_cache=/tmp/gtanja-npm npm install --no-save --package-lock=false playwright@1.58.2 playcanvas@2.8.0
npx playwright install chromium
node tests/christmas-entry.mjs
```

Ein installert Chromium kan brukast med `CHROMIUM_PATH=/path/to/chromium`. Testen brukar lokal HTTP og lokal PlayCanvas for repeterbare testar. Han beviser ikkje at CDN-lenker, fysisk mobil/TV, ekte kontrollar eller spelet frå GitHub Pages fungerer.

## Køyrebok

### 4. desember: X01 og start på X02

- Klona berre GtanjA til eit eige skymiljø og oppretta arbeidsgreina frå `188bda3`.
- La inn `christmas-preview.html` som lokal inngang til OW3. Endra ikkje rotlenkja eller produksjonsgreina.
- Køyrde 27 WELTBAU-regresjonsskript, 12 nyare OW3-regresjonsskript og motorpakken med 10 sjekkar: alle passerte. 526 OW3-modular passerte syntakssjekk.
- Playwright-nedlastinga fekk HTTP 403 i miljøet. Køyrde Chromium frå npm-pakken `@sparticuz/chromium@143.0.4` som lokalt alternativ, utan endring i spelet sine avhengnader.
- Chromium-testane passerte både rotlenkja til Fjord Drive og julekandidatlenkja til OW3. Ny OW3-spelar kunne velja fri køyring og køyra av garde med tastatur utan å starta oppdrag.
- Neste: verifiser oppdragsframhald, Academy-retur og køyring med berøring. Dei er ikkje dekte av den første nettlesartesten.

### 4. desember: sluttspurt for spelbar gåvekandidat i dag

Prioriter den første faktiske spelturen framfor nye funksjonar: inngang, styring, forståeleg oppdrag med parkering og synleg slutt, berging og framhald. Ikkje rekna dei 15 pakkane som ferdige for å møta fristen.

- Julekandidatlenkja har sitt eige spelminne. OW3 og julekandidaten kan no liggja på same domene utan å overstyra kvarandre sine speldata.
- Chromium (mobil emulert): opna julekandidaten, opna Academy, starta ryggjing, returnerte til hovudmenyen og køyrde fritt med berøringspedalen. Stadfesta at gasspådraget gjekk til null ved slepp.
- Chromium: same oppdrag vart tilbode og gjenopptatt etter omlasting. Testen sette opp eit aktivt oppdrag med det innebygde testoppsettet; han beviser ikkje at ein ny spelar klarer å finna og gjennomføra heile oppdraget.
- OR1-bergings-, MF2-ankomst- og Q41-sjekkane passerte. Fysisk mobil og PS5-kontroll er framleis ikkje verifiserte.

- Den eldre pedalkontrollen i OW3 opna feil spelinngang (Fjord Drive). Han peikar no til OW3-julekandidaten. Køyrde brems, revers, berøringsslepp, avbroten berøring og fokustap i Chromium. Trefflatene passerte i fem vindaugsstorleikar, både ute og i cockpit.
- Grand Tour passerte i Chromium: starta frå oppdragslista, fire markerte stopp, synleg resultat, 300 oppdragskredittar og eit lagra fullført oppdrag etter omlasting. Eit simulert saksekøyrt vogntog vart berga med «Manøvrer laus» utan å mista oppdraget. Testen plasserte bilen ved stoppa og simulerte fastkøyring; han beviser ikkje at alle vegstrekningane kan køyrast manuelt.
- OW3 sin gamle kampanjeaudit stoppa ved Gunnar fordi han ikkje utførte den nye BIR-sorteringa. Auditen følgjer no sorteringsreglane, testar at ein ikkje kan hoppa over levering, og verifiserer at sorteringsframdrifta overlever omlasting. Alle 20 kapittel, 74 steg, 84 gjenopptakingar og 10 leverte kolli passerte med testoppsett. Dette er ikkje ein samanhengande, manuelt køyrd kampanje.
- Begge PlayCanvas-adressene svarte med HTTP 200 frå testmiljøet. HTTP-sjekken erstattar ikkje ein full test over offentleg nett.
- Sykkeloppdraget viser no «Hent reservedelane» på bilverkstaden og «Lever reservedelane» ved Fjordbrua. Det krev at sjølve bilen står i feltet; tilhengaren åleine utløyser ikkje levering. Chromium verifiserte kartmål, dei to handlingane og synleg fullføring med testa bilplassering.
- Før publiseringsvurdering: køyr kandidaten samla med den faktiske inngangen. Prioriter reell samanhengande køyring/berging, belastning på mobil, og at ei heilt fersk lenkje startar utan gamle speldata. Frys nye funksjonar.
- Ein samanhengande nettlesartest på førehandsvald vegstrekning brukte vanleg tastatur, gass til meir enn 5 m/s, styringsinput og kontrollert brems til 0. Bilen køyrde om lag 33 m, med Tanja framleis kopla. Dette dekkjer ikkje ein heil tur mellom to oppdragsstader.
- Juleinngangen viser eit eige byggnamn, «Julekandidat 02». Modulversjonane er endra så vanleg nettlesarbuffer ikkje serverer den gamle oppdragskoden som den nye kandidaten.

### 4. desember kl. 13.20: faktisk tur frå SafeHouse

- Køyrde frå ein ny start på julelenkja, valde fri køyring og sette ruta til Hagesenteret på kartet. Standard Gamepad-inndata vart simulerte i Chromium; spelmotoren utførte køyringa utan ny plassering eller berging. 135,2 meter køyrde, stansa 6,4 m frå målet med Tanja kopla. Dette beviser ei farbar rute, ikkje at ein fysisk PS5-kontroll eller heile kampanjen er testa på maskinvare.
- Testen kan køyrast separat med `CANDIDATE_ONLY=trip node tests/christmas-entry.mjs`. Testen endrar ingen produksjonsfiler og brukar lokal Chromium.
- Publiseringsval ved godkjenning: ei eiga gåvelenkje på GitHub Pages med julekandidaten, utan å byte ut den eksisterande hovudlenkja. Verifiser publisert URL i fersk nettlesar og stadfest at den gamle inngangen framleis verkar. Ingen publisering er utført.
