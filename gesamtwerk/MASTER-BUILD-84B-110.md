# GTanjA · SAMLA BYGGJEKØ 84B–110
Dato: 2026-12-01. Utgangspunkt: reverse-73-precision-arcade @ 68dfdb079b2d55d4a0bfb881fa96557dc854097e, PR #5.
Dette er ein plan, ikkje ein påstand om gjennomført arbeid. Erstattar rekkjefølgja for vidare arbeid i DEVELOPMENT-75.md, bevarer krava.
## Objektiv og rammer
- Nullbudsjett, GTanjA åleine. Ingen endringar i GarasjeGym eller Kontorkaffe. Verna main/Pages og parallelle endringar.
- BTAU og alle påkoplingsvariantar: realistisk, manuelt ratt, analog pedal, ingen automatisk sentrering eller målstopp. Automatisk retningsval med to pedalar; motsett pedal bremsar; slepp før nytt trykk gir retningsbyte. Valfri D/N/R. Fjordbyen: arkade med valfri styringshjelp, realistisk svingretning og hengarvinkel.
- Tanja: lun, tolmodig, tørr humor, korte relevante råd. Meisterprøva utan råd, referansespor eller hjelpelinjer.
- Touch først, portrett og landskap, ingen tekst under systemfelt eller unødvendige kontrollar. Bruk eksisterande motorar, ikkje parallellimplementasjonar.
## Køyrereglar
Eit startoppdrag omfattar heile køen, i nummerorden. Før kvar pakke: hent aktuell grein og kontrollér avhengnader. Implementer, køyr målretta testar, lagre små etterprøvbare commits og noter resultat/artefaktar. Ved feil: diagnostiser, rett og køyr same test om att; etter to avgrensa reparasjonsforsøk, marker BLOKKERT, fortset med uavhengige pakkar. Ikkje hopp over avhengnader eller svekk godkjenningskrav. Ingen manuell godkjenning mellom ordinære pakkar; ikkje påstå asynkront arbeid utan reell utføringsmekanisme. Dersom kapasitet/verktøygrense stoppar køen, lagre checkpoint med siste verifiserte SHA og neste opne ordre; ikkje påstå at resten er utført.
Publiseringsporten er separat: alle kritiske automatiske testar grøne; ingen skjulte feil; fysisk mobilkontroll og uavhengig instruktørgjennomgang kan ikkje simulerast som bestått. Berre merge/deploy ved uttrykkeleg publiseringsfullmakt og bestått port. Verifiser Pages frå rett SHA. Test i kandidat før produksjon.
## Kjende feil ved start
- Candidate 46629590274: manuell kopling i nettlesar stoppa 2.49 cm frå kula, men venstre spegelmarkørar ikkje synlege (raud/blå n=0). Ingen stadfesting av spegelorientering.
- Legacy 46629582889: terrain/road QA grøn, render/controls feilar på "forward speed".
- 84a auto-retning 284 logiske kontrollar; full CI 46630722119 og 46630711179 under køyring ved planlegging.
- Load Master: godkjende pilotprofilar 75/123 kg, men full pickup-to-delivery og last-browser ikkje stadfesta. Tidlegare tidsavbrot.
- BTAU: fem referansar bestått gjennom pedalmotor; slope, reell touch og instruktørvurdering står att.
## Byggjekø
| ID | Bygg / fiks | Godkjenningsport | Avhengnad |
|---|---|---|---|
| 84B | Reproduser alle opne CI-feil, baseline, logg og fast testdata. | Gjenta feil med presis årsak eller dokumenter manglande reproduksjon. | — |
| 84C | Spegeloptikk: kameraretning, lag, render target/UV, venstre/høgre, pikselmarkørar; test direkte render target og composita cockpit separat. | Begge speglar viser reelle markørar med korrekt refleksjon og vertikal orientering i portrett/landskap; sjekk fysisk plassering av Tanja. | 84B |
| 84D | To-pedalssystem i alle modus inkl. frittståande Plug & Pray. Sleppe-interlock, begge pedalar, touch cancel, blur, pause, D/N/R, tastatur. Rydd vekk overflødige girkontrollar og cruise. | Begge retningar/retningbyte i faktisk motor, ingen framdrift utan input, ingen utilsikta revers, reell pointer/tastaturtest. | 84B |
| 84E | Rett legacy forward speed og Load Master-browser tidsavbrot med målrettet diagnose, ikkje slakke på krav. | Begge relevante teststeg grøne; ingen deaktivert test. | 84B |
| 84F | Cockpit og HUD: speglar, sete, ratt/pedalar, klart synsfelt, kompakt Tanja-visning og adaptive kameraval. | Render/screenshots i 360x800, 412x915, 800x360, 915x412 og nettbrett; ingen overdekking av kontrollar. | 84C,84D |
| 84G | BTAU: graderte deløvingar, 90 grader, blindside, portar, bakke; korreksjon etter feil, referanseavspeling og ghost i øving; manuell eksamen. | Faktisk pedalmotor med collision/sweep; kvar bane har løysing, små variasjonar og mogleg korrigering; eksamen utan hjelp. | 84C,84D |
| 85 | Overfør lastemesh, rotasjon/pose, stabling, karm, nett og alle fire festepunkt frå eksisterande Load Master. | Samme manifest og pose i lasteskjerm og på Tanja; inga duplisering eller usynleg last. | 84B |
| 86 | Versjonert save/resume for oppdrag, last, score og lasting; avbrot/refresh; migrer gamle lokale data. | Last+oppdrag overlever reload; inga dobbel belønning; avbroten lasting gir ikkje framdrift. | 85 |
| 87 | Alle relevante kampanjelastoppdrag får manifest; start med Berit/Kari; fleire hentingar og kapasitet. | Pilot pickup-to-delivery i browser, deretter kvart nytt manifest godkjend utan omgåing av sikkerheitsreglar. | 85,86 |
| 88 | Lastvekt, tyngdepunkt, sidebalanse, tregleik og bremselengd påverkar køyring; dynamisk sikring. | Tom/halv/full last og asymmetrisk last, bakkar/kurver/brems, ingen NaN/eksplosjon; kalibrert spelmodell, ikkje verkeleg lastsikring. | 85 |
| 89 | Kollisjonar ved overheng, høge gjenstandar, langlast, hengarhjørne og korrekt visuell merking. | Sveipt kollisjon for last og hengar; ingen teleport gjennom hinder. | 85,88 |
| 90 | BIR individuell lossing og sortering: eksisterande rute, gratisdel/hall og containerrekkje; faktisk gods blir fjerna. | Full pilotløype frå hent til korrekt container, feil sortering gir presis feedback; ingen dobbel levering. | 87,89 |
| 91 | Felles progresjon, vanskegrad, lokale rekordar og deterministisk utfordring for seks lasteminispel. | Poeng og stjerner reproduserbare; lagring og omstart fungerer. | 86 |
| 92 | Lastematrise: miks av stabling/rotasjon/høgkant, lange ting, stropp/nett/festepunkt, vekter, trygg avvising. | Kjør automatisert matrise med lagra seed og tal på beståtte/feila; minst éi verifisert løysing per fast utfordring; ingen regelreduksjon. | 85–91 |
| 93 | Plug & Pray: presis manuell tilnærming, kopling, wire, lys, nasehjul ned/opp; korrekt Tanja-design og overføring til SafeHouse. | Full på/fråkopling i begge visningar, same tilstand etter retur; ingen automatisk målbrems. | 84C,84D,86 |
| 94 | StropShop verkstadutfordring med fire krokar, fornuftig utstyr og faktisk sikringsmotor. | Gyldig/ugyldig rigg gir rett resultat, ingen uendeleg XP. | 92 |
| 95 | Parkeringsoppdrag ved SafeHouse, gard, verkstad, Benzen, camping og BIR med arkadeprofil. | Kontroller parkering og svingradius, trygg tilkomst/avreise utan blokkering av trafikk. | 84D,84G |
| 96 | BIR Challenge: henta, sikra, køyr, sorter, loss og score; omsyn til kø/trafikk. | Verifisert heilskapleg løype, korrekt last og score, feilretting og avbrot. | 90,95 |
| 97 | TanjaTetris: stigande vanskegrad, 3D-rotasjon/høgkant, få løysingar, hint berre i øving. | Verifisert løysing per brett og kontroll av ugyldige posisjonar. | 92 |
| 98 | Hagebonanza, Perfekt750, Kaoskontoret, Kulekunst, Langlastduell: særpreg, humor, eskalering. | Distinkte mål og reproduserbare poeng; alle nivå moglege å fullføra. | 91,92 |
| 99 | Rivalar/Trailer Wars: lokale, repeterbare utfordringar; Gunnar, Tommy, Trine; leaderboard. | Fair start/score, ingen brot på kampanjen. Elgopaten nest sist og Rolf sist. | 91,95,96 |
| 100 | Minispelarkade: éin tydeleg inngang frå spelmeny, retur same stad/tilstand; ikkje tap last eller oppdrag. | Opne/avbryt/fullfør alle spel i browser og verifiser retur. | 86,93–99 |
| 101 | Køyreflyt i Fjordbyen: svingassistent, fart, kryss/høgbrekk, trafikkprioritet, rygging rundt hinder; ikkje autopilot. | Faktisk motor med bil+henger og trafikk; korriger jam, ståande overlap og manuell override. | 84D,88,89 |
| 102 | Verdskvalitet: vegar/terrengovergangar, skilt, kulturlandskap, BIR og alle lokasjonar; siktmodell. | Bevar 14 parkeringstilkomstar, eksisterande landemerke og reelle tilkomstruter; ingen nye blokkeringar. | 101 |
| 103 | NPC og oppdrag: naturlege møte, heilskapleg dialog, rivalnamn/minikart og kampanjeprogresjon. | Alle 20 kapittel i riktig rekkjefølgje, oppdragsgating og stjerner, ingen fastlåsing. | 87,90,99,100 |
| 104 | Felles designrevisjon: kontrollar, trykkflater, kart, orientering, Android systemfelt, lyd/haptikk og nynorsk. | Skjermmatrise med reelle skjermbilete; ingen overlapp eller klipp; konsistent labels. | 84F,100 |
| 105 | Yting: måle oppstart, FPS/frame time, minne og render target, LOD, tunge innlastingar. | Reproduserbar headless benchmark og rapport; ikkje bruk headless FPS som fysisk mobilmåling. | 101–104 |
| 106 | Robustheit: input cancel, refresh, storage fail, bakgrunn/framgrunn, pause, reset, modusskifte, avbrot. | Ingen utilsikta input, tapte oppdrag eller dobbel score; tydeleg gjenoppretting. | 86,100,104 |
| 107 | Samla automatisert ende-til-ende test: all kampanje, last, BIR, minispel, trafikk og kontroll. | Kritiske portar 100% grøne, full candidate + legacy CI; lagra loggar, screenshots, seed og SHA. | 84B–106 |
| 108 | Praktisk mobiltest på S24 Plus og nettbrett; uavhengig køyrelærar-/førarvurdering av BTAU. | Reell rapport frå fysisk brukar/utstyr; ikkje simuler godkjenning. | 107 |
| 109 | Sluttkontroll: samanlikn main, bevar parallelle endringar, vurder risiko og rollback, ferdig kandidat. | Ingen kjende kritiske feil, dokumenterte avvik, verifisert backup/rollback-plan. | 107,108 |
| 110 | Publisering etter uttrykkeleg fullmakt. | Merge rett SHA, Pages success og verifisert live røykprøve; elles ikkje publiser. | 109 |
## Checkpoint / sluttstatus
For kvar ordre: ID, status (PASS/FAIL/BLOKKERT/IKKJE KØYRT), commit, konkrete testar og resultat, gjenståande risiko, neste avhengnad. Ved slutten: summer faktisk beståtte kontrollar (skil logikk, motor, render, fysisk testing); rapporter feila, opne portar, og testlenke. Ikkje kall ein plan eller pågåande test ferdig. 
