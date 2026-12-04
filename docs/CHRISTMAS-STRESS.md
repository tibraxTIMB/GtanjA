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
| Kampanje | Audit av 20/20 kapittel, 74 steg, 84 gjenopptakingar, 10 kolli og 104 ruteetappar (om lag 40 km). Testplasseringar og syntetisk sertifikat. | Full samanhengande kampanje med faktisk reise, spelhandlingar og Academy. Nettlesarsveip går separat. |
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
- **Load Master:** live baseline-repro viste tre lasta objekt i feil lagringsrom. Objekt vart tekne opp att etter omlasting av ramma (ikkje dokumentert tapt last ved omlasting). Isolert retting passerte Chrome-test av dei faktiske lagringsskripta med modullar blokkerte: rammeomlasting, oppheving av juleutkast og urørt førehandsvisingsdata. Full verifisering med spelmodullane, godkjend last og rekord står att.
