# GTanjA 6: attståande sluttkontroll før julegåva

Dette er ei sjekkliste, ikkje eit publiseringsvedtak. Sjå [stresstestloggen](CHRISTMAS-STRESS.md) for eksakte bygg og bevis.

| Område | Dokumentert hittil | Manglar før endeleg vurdering |
|---|---|---|
| Kampanje | 20 kapittel og 74 steg gjennomgått. Berit-lasset har tre reelt plasserte og sikra kolli. | Testen flytta bilen mellom fleire stopp. Første kampanjetur bestod frå vanleg start (523,64 m) og Sorteringsdebut opna. Resten av turane mellom alle kampanjestopp er ikkje køyrde. |
| Framkomst | Fleire samanhengande vegbein, Byisen, BIR-port og berging frå ein fysisk fastkøyrd situasjon ved SafeHouse. | Bruk vegskifte, bratt terreng og smale passasjar for ny negativ test. Skill fastkøyring frå dårleg automatisert styring. |
| Academy | Rett bak fullført og returnert til tittel med simulert Xbox. Blindside køyrd frå vanleg start. | Fleire øvingar og fysisk kontrollar. |
| Lastmeister | TanjaTetris fullført med 965 poeng og godkjend retur; tidsstopp ved fråkopling; mus, tastatur, touch og kontrollar i same økt. | Resten av minispela er ikkje alle fullførte med berre kontrollar. |
| By, NPC og dialog | 19 vanlege NPC-ar og samtalelagring kontrollert med plassert bil. Elgopaten-møte og festival har eigne prøver. | Ingen påstand om at alle kan nåast til fots eller med bil frå alle retningar. Sjå særleg på dei vanskelegaste stadene som spelaren faktisk må nå. |
| Mobil og TV | Playwright-berøring i liggjande skjerm; Gamepad API med simulerte Xbox- og PlayStation-profilar. | Ståande/liggjande og frigjeven gass under rotasjon bestod emulert nettlesar. Fysisk Android, PC, TV/HDMI, Xbox, DualShock og DualSense er ikkje stadfesta. |
| Utsjånad og flyt | Ryggjesikt, avkøyringspil og oppdragsmarkeringar verifiserte i eigne køyringar. | Sjå ferske, reelle bilete av start, vanleg køyring, rygging og oppdragsresultat før visuell godkjenning. |

Sluttkandidaten skal identifiserast med commit og nettlesar-/maskinvarekontrollar. Ingen merge til produksjon, Pages-endring eller publisering av juleutgåva utan uttrykkeleg godkjenning. Test og utvikling i isolerte greiner, utan kostnad og utan kopling til GarasjeGym.

- [Verifisert samanhengande kampanjestart](https://github.com/tibraxTIMB/GtanjA/actions/runs/47454709010): 524 m til BIR, quiz med vanlege klikk og 726 m vidare til Ombruksbutikken, der rett lasteverkstad opna. Inga testplassering. Retur, lossing og exit er framleis ikkje verifiserte i same køyreøkt.

- [Samanhengande lastretur](https://github.com/tibraxTIMB/GtanjA/actions/runs/47467823855): tre kolli pakka og sikra med simulert kontroll; 725 m tilbake til BIR med 75 kg. Innport, loss og utgang er ikkje stadfesta i same økt.

- [Innport og første sortering med last](https://github.com/tibraxTIMB/GtanjA/actions/runs/47473612682): bil og hengar kryssa porten i same køyring; første kolli levert ved Gjenbruksbua. To kolli og utgangen stod att i denne prøva.


## Første kampanjekapittel: samla bevis før utporten (5. desember)

- [Automatisk godkjenning og utgangsrute](https://github.com/tibraxTIMB/GtanjA/actions/runs/47478990401): heile vegen frå den naturlege SafeHouse-starten gjennom quiz, Ombruksbutikken og retur med tre pakka/sikra kolli. Begge køyretøya kryssa innporten; alle tre kollia vart leverte og leveringa automatisk godkjend. Køyrde 238,69 m på utgangsruta før testfristen gjekk ut. Ved stopp av testen hadde vogntoget 37,38 m att og var framleis i rørsle. Ingenting tyder på spelstopp i den delen.
- Attstår å verifisera i éi samanhengande økt: fysisk utport med begge køyretøya, resultatruta og at neste kapittel blir tilrådd. Kampanjeregresjon med plasserte stopp har breiare dekning, men beviser ikkje samanhengande køyring. Kontrollen var simulert; fysisk kontroll er framleis ikkje testa.
