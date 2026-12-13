# GTanjA 6 – The Bos Wars: overlevering 6. desember 2026

**Status: lagt på pause, ikkje lansert.** Dette er eit kontrollpunkt for å ta opp att utvikling, ikkje ei godkjenning for publisering.

| Kva | Kvar |
| --- | --- |
| Arbeidsgrein | `christmas-release-x01-x15` i `tibraxTIMB/GtanjA` |
| Frosen kopi | `checkpoint-christmas-2026-12-06` (denne fila ligg òg der) |
| Siste testa kildekode før dette dokumentet | `7dfdf6d128ba17d24dc458950395a963db1e0ad6` |
| Inngangspunkt | `christmas-preview.html` → `preview-ow3/weltbau.html?entry=menu&release=christmas` |
| Dokumentasjon | [Testjournal](CHRISTMAS-STRESS.md) · [Utgjevingssjekkliste](CHRISTMAS-RELEASE-CHECKLIST.md) · [Testfrekvens](CHRISTMAS-QA-CADENCE.md) |
| Siste automatisk køyring | [#75 / Actions 47641556234](https://github.com/tibraxTIMB/GtanjA/actions/runs/47641556234), full 4/5; ikkje ei grøn utgjevingskøyring |
| Privat speleversjon | Separat, ikkje oppdatert. Hand-over-kandidaten er ikkje bygd inn i den private spelelenkja. |

Hald den frosne kopien urørt. Start vidare jobb frå arbeidsgreina på ei ny emnegrein. Lagr helst kvar endring i GitHub etter ein verifisert, reversibel test. Alt arbeid i dette prosjektet skal berre vere i GTanjA, ved absolutt nullbudsjett og utan ressursar frå GarasjeGym eller andre prosjekt.

## Kva som faktisk er verifisert

- **Hovudhistoria:** 18/20 kapittel er skjerm- og vegtesta utan testplassering under sjølve kapittelet. Dei fire første er køyrde samanhengande frå tom lagring; dei andre er i hovudsak prøvde kvar for seg med tidlegare framdrift førehandssett. Ein separat UI-regresjon kom gjennom 20/20 kapittel og 74 steg med testplasserte stopp. Det er ikkje éi komplett samanhengande vegkøyring.
- **Rolf-finalen:** [#69](https://github.com/tibraxTIMB/GtanjA/actions/runs/47620660984) 5/5, 2,95 km og seks stopp utan testplassering i kapittelet, sluttvask 100 %, Benzen-utgreiing og opna spa-handbok. Brukte simulert Xbox og vanleg peikarhald.
- **Spelbarheit:** BTau-tekst som sperra utsynet er retta og prøvd i fire emulerte skjermstorleikar. SafeHouse-berging og oppstart bestod på nytt i #75. Ved Camilla-stansen har ordinær «Manøvrer laus» to gonger frigjort vogntoget utan å miste last, kopling eller oppdragssteg. I [#72](https://github.com/tibraxTIMB/GtanjA/actions/runs/47630751876) køyrde vogntoget 734 m vidare etter berginga.
- **Knappar:** [#73](https://github.com/tibraxTIMB/GtanjA/actions/runs/47636234262) verifiserte alle sju tydelegare byfest- og finaleknappar med ekte nettlesarklikk og plasserte stopp. Knut sine saksdokument og Elgopaten sine bilet-/skiltknappar er òg verifiserte separat.
- **Dialog og kontroll:** 19/19 ordinære samtalar med historikk og omlasting bestod med plasserte møte. Simulert kontrollar: trygg fråkopling/attkopling og TanjaTetris frå start til resultat. Ikkje fysisk DualSense/Xbox, TV-gjennomspeling eller naturleg køyring mellom alle NPC-ar.

## Opne punkt i prioritert rekkjefølgje

1. **Camping-Camilla:** Verifiser siste leveringsetappe, Campingbygging og sluttpanelet. Siste runde lasta madrassen, men testsjåføren avbraut ved si tryggleiksgrense om lag 77 m frå Campingplassen. Kopling intakt; ingen stadfesta hardlås. Bruk reell brems/manøvrering eller naturleg omveg; ikkje berre auk tidsgrensa.
2. **Elgopaten:** Fullfør Bensinstasjonen → Gardane med ordinær rutekøyring. Forsoninga er allereie verifisert ved plasserte stopp. I #75 stadfesta ekte peikarklikk boarding, og elgmodellen vart flytta frå Fjord world til TANJA 750XL. Testen kom forbi kravet om minst 7 m veglengd med elgen om bord etter éi plassert start. Han feila deretter på Playwright-oppslaget `getByRole(...Avslutt tur...).isEnabled()` under rørsle. Det beviser ikkje verken fungerande eller øydelagd avstiging. Neste prøve: les `#elkRideAction` direkte for faktisk skjult/sperra kontroll i fart, mål fart og posisjon, stopp på open flate, klikk ordinær «Avslutt tur» og kontroller at modellen er ute av hengaren og venskapet er bevart. Test gamepad separat.
3. **Førsteinntrykk og sluttregresjon:** Frå tom lagring, verifiser fri køyring, kort forståeleg oppdrag med tydeleg parkering/avslutning, berging, lagring og omlasting. Køyr gjennom resterande sideoppdrag/minispel og verifiser fysisk TV/kontrollar, mobil og nettbrett. Hald simulert input og emulerte skjermstorleikar frå faktisk maskinvare.

## Slik tek me det opp att

1. Opne julegreina og les denne fila og testjournalen. Bruk ei ny emnegrein for neste konkrete oppgåve. Ved behov: `git fetch origin`, så `git switch -c <ny-emnegrein> origin/christmas-release-x01-x15`.
2. Test inngangspunktet i nettlesar over lokal HTTP, ikkje `file://`. Workflow `.github/workflows/christmas-stress.yml` viser dei festa npm-avhengnadene og kommandoane; modeval ligg i `docs/CHRISTMAS-QA-CADENCE.md`. Siste passasjerprøve: `CAMPAIGN_START=19 CAMPAIGN_STOP=19 CAMPAIGN_FAST=1 CAMPAIGN_TRUSTED=1 CAMPAIGN_ELK_RIDE=1 node tests/stress-campaign.mjs`.
3. Test- og dagsrapportautomatiseringa er sett på pause ved denne overleveringa. Start dei ikkje att før brukaren ber om å halde fram. Sjekk at eventuelle fornya datoar eller frekvens er det brukaren vil ha.
4. **Publiseringsport:** Frå ein namngjeven kandidat, køyr full regresjon (`force_full=1` på isolert kandidat ved behov) og dokumenter at dei opne punkta er løyste eller eksplisitt aksepterte. Verifiser faktisk inngang og lagringsskilje (`gtanja.release.christmas:`). Ei privat oppdatering og ei endeleg utgjeving er to ulike handlingar. Be om uttrykkeleg godkjenning før endeleg publisering; ikkje slå saman til `main`, endre Pages, opprette GitHub Release eller endre den private spelelenkja som del av denne pausen.
