# GTanjA 6 — BACK THAT ASS UP · Academy PRO
Plan 1.0 | 1. desember 2026 | WELTBAU kandidat
## Mandat
Eit sjølvstendig, spelbart ryggjeakademi med pedagogisk verdi, integrert i Fjordbyen og Trailer Wars. Toyota bZ4X MY2025 før facelift, venstrestyrt, Brenderup 750XL (Tanja). Null budsjett, ingen nye betalte API-ar eller tenester. Ikkje rør andre prosjekt. Ingen påstand om godkjend køyreopplæring.
## Baseline og byggjeport
- Kandidat: living-fjordbyen-24, PR #4. Baseline 2c4f7c925725663a5be999b338c62cfb5dae0080.
- Main ved kontroll: 59a90e889d16b5aa7f9b8d59060fc2d0a397e73f. Parallelle Load Master-endringar skal vernast.
- Kandidat-QA 46540161519 og 46540152610 feila før nettlesarfasen på dobbel goal-deklarasjon i main-12.mjs. Same konflikt i main-13.mjs funnen ved inspeksjon. P00 rettar desse utan funksjonsendring og utvidar eksisterande browser-smoke med cockpit.
- Ikkje slå saman eller publiser før grøn, reproduserbar kandidat-QA og regresjon mot oppdatert main. Ikkje slett historiske testar for å oppnå grønt.
## Arbeidsordrar
| ID | Leveranse | Godkjenningskrav | Avhengig |
| --- | --- | --- | --- |
| P00 | Stabil byggjebase, rette syntaks, avklare PR-diff | Alle eksisterande Node-testar og syntax-check; faktisk browserjobb startar | — |
| P01 | Live cockpit og optisk sanity | Begge speglar har ulik og korrekt spegelvendt scene, synleg Tanja, referansestolpar og rørsle; inga svart flate; ingen oppstartsfeil | P00 |
| P02 | Kalibreringsprofil bZ4X/Tanja | Einingar SI; skil dokumenterte dimensjonar frå estimerte auge-/spegel-/kuleposisjonar og rattvandring. Måleskjema for fysisk rigg. Lagre og nullstill kalibrering. | P01 |
| P03 | Interiør og ergonomi | Høgt instrument, låg rattplassering, naturleg sittestilling, A-stolpar, midtspegel og sidespegelhus; ingen gjennomskinande karosserifeil | P02 |
| P04 | Real Mirrors | Reflektert auge/plan-geometri, separat FOV, justering og reelle blindsoner; ikkje kamera som alltid følgjer hengaren. Venstre/høgre test med asymmetriske objekt. | P02–03 |
| P05 | Steering Lab | Gradert ratt, fleire omgrep, faktisk utslag, låg fart, korrigerande framdrag, girinterlock; ratt held posisjon ved nytt grep; ikkje skjult assistanse | P02 |
| P06 | Felles presisjonsfysikk | Kinematikk for bilens bakaksel, kule, hengaraksling; Ackermann; realistisk saksegrense, karosseri og drag. Ikkje framstille idealisert modell som fysisk validert. | P02, P05 |
| P07 | Dynamic Guidelines | Identisk geometri for prediksjon og køyremotor. Avstandsmerke, bilfront/drag, avgrensing ved kollisjon; inga skjult styring. Test side, vinkel, bremse og retning. | P06 |
| P08 | Fem unike baner | Rett, sideforskyving, skrå, 90° god side, blindside. Faktisk ulik geometri og hindringar, målfelt, kollisjonsfrie referanseruter og menneskeleg køyrbare manøvrar. | P06–07 |
| P09 | Tanja Coach | Tilbakemelding på årsak, ikkje berre feil; små korrigeringar, saksefare, framdrag, utsving. Råd skal vera basert på aktuell tilstand og ikkje hevda at banen er trygg. | P06–08 |
| P10 | Instruksjonsfilm 2.0 | Seks korte demonstrasjonar med tekst, pause, kapittel, valfri tale; korrekt spegel- og rattretning, synkronisert med geometrien; ingen lydavhengig instruksjon. | P04–09 |
| P11 | Ghost Replay | Lagra tidsserie for pose, ratt, gir, kontakt, avvik og framdrag; tidslinje og før/etter; replay endrar ikkje resultat eller fysikk. | P06 |
| P12 | Master Exam | Berre førarperspektiv, ekte speglar og lovlege fokusvinklar; ingen guidelinjer eller skjult hjelp; separat stjerneprogresjon; ikkje fartspress; framdrag er legitim korrigering. | P04–11 |
| P13 | Trailer Wars / Tommy Tysse | Oppdrag ved fysisk lokasjon; inngang til akademi, lagra bytilstand; verifisert resultat tilbake til kampanjen. Avbrot gir inga stjerne; ikkje dupliser XP. | P12 |
| P14 | Mobil, tilgjenge og yting | 693×320, 924×428, 390×844, 1280×800; store touchflater, samtidige pedal/ratt, ingen overlapp, spegeloppløysing tilpassa yting. Mål ≥30 FPS på faktisk Galaxy S24 Plus i normal modus, rapporter måling. | P01–13 |
| P15 | QA og release | Node/geometri, browser/screenshot, reelle touch-testar, fem fullførte øvingar, avbrot/retur, rollback- og lagringskontroll. Fagleg trafikklærarvurdering og fysisk kalibrering som separat opplæringsport. | Alle |
## Akseptansematrise
- 5/5 baner kan fullførast med faktisk ratt/pedal-input, ikkje berre invers referanserute.
- 0 ukjende/ikkje-handterte runtime-feil. Ingen maskering av testfeil. Skjermbilete for cockpit, begge speglar, toppview og sluttresultat.
- Mirror golden test: sett raudt objekt på venstre side, blått på høgre, flytt Tanja og bilen; kontroller kvar spegelflate, rett spegelvending, blindsona og at scene oppdaterer seg.
- Hjelpelinjer: maksimalt 2 cm modellavvik ved same starttilstand, ratt og faktisk tilbakelagd distanse; fysisk avvik krev separat måling.
- Posisjonsmål og toleransar er spelmål, ikkje dokumentert sensor- eller målenøyaktigheit.
- Prøve: ingen top-down, eksternt kamera, guidelinjer eller aktiv coach; spegeljustering og lovleg framdrag framleis tillate. 15 stjerner totalt. Skil trening og prøve.
- Lagre lokalt med versjonerte nøklar. Test oppdatering, reload, avbrot, og at eksisterande kampanjestjerner og XP ikkje blir endra utilsikta.
- Release: same merge commit skal testast før publisering. Verifiser live URL og versjons-ID etter Pages deployment. Null budsjett.
## Kvalitetsportar
G0 = stabil baseline (P00); G1 = optisk brukbar cockpit (P01–04); G2 = validert spelgeometri og baner (P05–08); G3 = komplett akademi (P09–12); G4 = kampanje, mobil og release (P13–15). Ingen port får status godkjend utan testbevis.
## Status ved oppretting
P00: konkret syntaksretting og utvida smoke-test lagra. CI må stadfesta resultat. P01–15: planlagde eller delvis eksisterande funksjonar, ikkje godkjende. Ingen publisering. Opplæringsverdi krev fysisk kalibrering, praktisk testing og fagleg vurdering.

## Kandidat 39 – implementasjonsstatus
P02: lagra og avgrensa sete/spegelkalibrering (spelestimat, ikkje fysisk kalibrert). P03: enkle stolpesilhuettar, eksisterande dash; full 3D-interiør og midtspegel manglar. P04: eksisterande to spegelkamera + lagra justering; eksakt refleksjonsplan og fysisk blindsonemåling manglar. P05: fri rattlab. P06–08: dragprediksjon og fem baner med 0/2/4/6/8 særskilde hindringar; referansesveip testa. P09: tilstandsbasert coach. P10: 48 s demonstrasjon; visuell fagtest att. P11: 10 Hz Ghost Replay med siste fullførte opptak lagra. P12: redusert prøve-HUD og ingen trekk berre for framdrag. P14: kompakt skjermtilpassing, yting ikkje fysisk målt. P13 og P15 ikkje godkjende.

## Kandidat 40
P13: Tommy si meisterprøve krev godkjend blindside i akademiet; byposisjon, kopling, oppdrag og navigasjon blir mellombels lagra i minnet. Avbrot gir ikkje kampanjestjerne; retur kan prøvast om att. P00: korrigert frigjeving av pedal i main-10 for eldre verdstest, ny CI må verifisera. P14: browser-smoke utvida til fire skjermstorleikar og kalibrering/rattlab. P15: release framleis sperra til grøn CI, kontrollert samanslåing og manuell test. Optisk spegelvalidering, full fysisk riggkalibrering, komplett interiør, praktisk femnivå-test og fysisk S24-yting er ikkje godkjende. Ved reload midt i Tommy-prøva må kampanjeoppdraget startast på nytt; tidlegare fullførte kapittel blir verna.
