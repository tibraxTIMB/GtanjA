# GTanjA 6: attståande sluttkontroll før julegåva

Dette er ei sjekkliste, ikkje eit publiseringsvedtak. Sjå [stresstestloggen](CHRISTMAS-STRESS.md) for eksakte bygg og bevis.

| Område | Dokumentert hittil | Manglar før endeleg vurdering |
|---|---|---|
| Kampanje | 20 kapittel og 74 steg med plasserte stopp. [Dei fire første kapitla](https://github.com/tibraxTIMB/GtanjA/actions/runs/47520182294) vart fullførte samanhengande frå fersk start, ca. 6,27 km utan testplassering. Lagring etter Hagebonanza er verifisert separat. | Køyr vidare frå kapittel 5 utan testplassering. |
| Framkomst | Fleire samanhengande vegbein, Byisen, BIR-port og lokal frigjering med «Manøvrer laus» etter faktisk kontakt ved SafeHouse, med plassert teststart og kopla hengar. | Bruk vegskifte, bratt terreng og smale passasjar for ny negativ test. Skill fastkøyring frå dårleg automatisert styring. |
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
- Etter denne køyringa stod dette att å verifisera i éi samanhengande økt: fysisk utport med begge køyretøya, resultatruta og at neste kapittel blir tilrådd. Kampanjeregresjon med plasserte stopp har breiare dekning, men beviser ikkje samanhengande køyring. Kontrollen var simulert; fysisk kontroll er framleis ikkje testa.

## Første kapittel fullført frå vanleg start

Nettlesarprøva av [9f99f1b](https://github.com/tibraxTIMB/GtanjA/actions/runs/47481477415) gjekk frå naturleg SafeHouse-start til ferdig Sorteringsdebut utan testplassering: 523,69 m til BIR, 727,32 m til Ombruksbutikken, 724,42 m tilbake med tre sikra kolli (75 kg), 30,57 m gjennom innporten, 128,00 m til Gjenbruksbua og 274,57 m gjennom utporten. Alle tre kollia vart leverte med vanlege UI-klikk, og leveringa vart godkjend automatisk. Bil og hengar kryssa utporten (`exits=1`). Resultat for Sorteringsdebut vart vist; «Køyr vidare» lukka det, med tom last, inga aktiv oppgåve og Tanja framleis kopla. Totalt 2,409 km, køyrt med simulert standardkontroll. Alle tre nettlesargruppene bestod. Dette gjeld kapittel 1; neste kapittel, resten av vegen og fysisk kontroll er ikkje dekte i denne prøva.

I [køyring 47486836964](https://github.com/tibraxTIMB/GtanjA/actions/runs/47486836964) (`4cd07c7`) bestod alle tre nettlesargruppene. Frå ordinær SafeHouse-start vart heile Sorteringsdebut fullført og vogntoget køyrt 409,99 m vidare til Hagesenteret (om lag 2,816 km totalt, inga testplassering). Oppdragstavla peika på Kvist-Kari, den valde kartvegen fungerte, og Hagebonanza opna 5,63 m frå målet med Tanja kopla. Oppdraget vart ikkje gjennomført. Berit si eiga sluttreplikk vart verifisert i den samanhengande køyringa; Berit og Kari sine eigne replikkar bestod òg i kampanjeregresjonen med plasserte stopp. Modelltest bestod for eldre lagring og lagring/lesing av replikkane. Ved Gjenbruksbua stoppa vogntoget i det faktiske mottaksfeltet med gassen sleppt og `stuck=0`; alle tre kolli vart leverte. Dette gjer ikkje den tidlegare kollisjonen ferdig undersøkt.

I [køyring 47489292514](https://github.com/tibraxTIMB/GtanjA/actions/runs/47489292514) (`2a08358`) bestod 3 av 3 nettlesargrupper. Frå naturleg SafeHouse-start fullførte vogntoget Sorteringsdebut og køyrde 408,18 m vidare til Hagesenteret. Hagebonanza vart starta med ein vanleg knapp frå oppdragsintroen. Spelet opna den rette lasteverkstaden (`garden`) i oppdragsmodus, med Tanja kopla og 0 m endring i posisjon. Om lag 2,818 km totalt med simulert standardkontroll, utan testplassering. Lasting av hageavfallet og resten av Hagebonanza vart ikkje køyrt i denne prøva.

I [køyring 47491785630](https://github.com/tibraxTIMB/GtanjA/actions/runs/47491785630) (`d0b8f0e`) bestod alle tre nettlesargruppene. Sorteringsdebut vart fullført igjen. Etter 411,19 m vidare til Hagesenteret vart dei fire kollia til Hagebonanza (123 kg) lagde på planet og sikra med felles stropp og nett via simulert Xbox. Spelet godtok lasta utan posisjonsendring. Same kontrollar gjekk tilbake til køyring utan pause eller hengjande gass, og vogntoget køyrde 141,41 m heim. Alle tre svara i tryggleiksquizen gjekk gjennom. BIR vart neste rutemål med dei fire kollia framleis om bord. Om lag 2,964 km frå ordinær SafeHouse-start, utan testplassering. Turen til BIR med hageavfallet, dei to mottaka og fullføringa står att.

I [køyring 47494389401](https://github.com/tibraxTIMB/GtanjA/actions/runs/47494389401) (`55eebb`) bestod alle tre nettlesargruppene. Sorteringsdebut og Hagebonanza vart fullførte i éi økt frå vanleg SafeHouse-start, 3,913 km utan testplassering. Første kapittel: all ordinær last og godkjenning, begge portkryssingar og Berit si avslutning. Hagebonanza: fire kolli/123 kg pakka og sikra med simulert Xbox, 141,45 m heim og full tryggleiksquiz. Deretter 527,13 m lasta køyring til BIR, 31,21 m inn porten, 256,23 m til Stein (to jordsekkar) og 73,24 m til Hageavfall (kvist og lauv), med ordinære klikk for alle leveringane. Køyrde 68,92 m gjennom utporten med både bil og hengar, fekk Kari si eiga avslutning, og «Køyr vidare» lét riggen vere kopla, tom og utan aktivt oppdrag. Ingen fysisk kontroll er testa.
