// Authored local dialogue graph; paired replies and alternative reactions.
export const conversations={
  "berit": [
    {
      "id": "Runden",
      "opening": "Tanja! Eg kjende att nasehjulet før eg såg bilen. Kva har de med dykk i dag?",
      "branches": [
        {
          "kind": "learn",
          "q": "Ja, og eg har sortert alt før eg kom.",
          "a": "Flott! Då går det mykje fortare. Følg køyreretninga rundt hallen, så kjem du til mottaka.",
          "follow": "Kvar skal eg stoppa når eg lossar?",
          "reply": "I den merkte stoppsona, ikkje midt i svingen. Stopp heilt før du lossar; då kjem også nestemann fram.",
          "alternate": "Eg lovar å ikkje laga kork.",
          "alternateReply": "Det er musikk i øyra mine. God flyt, god dag!"
        },
        {
          "kind": "challenge",
          "q": "Eg er litt usikker på kvar eg skal lossa. Kan du hjelpa?",
          "a": "Sjølvsagt. Kva du har med avgjer mottaket. Bruk anleggskartet eller spør oss ved stasjonen.",
          "follow": "Kva gjer eg om eg køyrer forbi mottaket?",
          "reply": "Ta ein runde til. Anleggskartet viser mottaka. Ein ekstra runde er betre enn å rygga mot køen.",
          "alternate": "Då følgjer eg kartet rundt hallen.",
          "alternateReply": "Flott. Stopp ved mottaket før du lossar."
        },
        {
          "kind": "joke",
          "q": "Berre ein tom Tanja på luftetur i dag!",
          "a": "Ein tom Tanja! Då får ho nyta utsikta og la dei med lass sleppa fram.",
          "follow": "Har du nokon gong hatt ein heilt tom dag her?",
          "reply": "Nei, men me har hatt ein heil time utan at nokon leverte ein sofa.",
          "alternate": "Ho skal ikkje vera til bry.",
          "alternateReply": "Då er me vener. God tur, begge to!"
        }
      ]
    },
    {
      "id": "Ombruk",
      "opening": "Ein kunde ville kasta ein fin stol i restavfallet. Eg fekk han over til ombruk. Har du noko som fortener eit nytt liv?",
      "branches": [
        {
          "kind": "learn",
          "q": "Eg vil levera ting som andre kan bruka. Kva tek de imot?",
          "a": "Start ved ombruksmottaket. Ein heil stol er ein stol der; i restavfallet er han berre ei tung avgjerd.",
          "follow": "Kva om tingen treng ein liten reparasjon?",
          "reply": "Spør oss ved ombruksmottaket; tilstanden avgjer kva som kan leverast der."
        },
        {
          "kind": "challenge",
          "q": "Er alt gammalt automatisk ombruk?",
          "a": "Ein stol med tre bein er ikkje automatisk designmøbel.",
          "follow": "Kva med ein stol som er ustabil?",
          "reply": "Han må reparerast før nokon set seg på han."
        },
        {
          "kind": "joke",
          "q": "Kva er det raraste nokon har levert?",
          "a": "Ein kunde leverte ein ubrukt treningsplan. Eg visste ikkje kva container.",
          "follow": "Kunne nokon faktisk brukt den treningsplanen?",
          "reply": "Kanskje. Han var heilt ubrukt, akkurat som joggeskoa til eigaren."
        }
      ]
    },
    {
      "id": "Tid",
      "opening": "Du ser ut som du har det travelt. Folk blir ofte seine fordi dei må leita etter rett bos oppi hengaren.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis kan eg spara tid på BIR?",
          "a": "Sortering før avreise sparer tid ved mottaka.",
          "follow": "Korleis bør eg leggja opp lasta?",
          "reply": "Hald ulike avfallstypar skilde, så du lett kjem til dei i leveringsrekkjefølgja."
        },
        {
          "kind": "challenge",
          "q": "Kan eg berre køyra fortare mellom mottaka?",
          "a": "Å køyra fortare mellom containerane er ikkje løysinga.",
          "follow": "Kva bør eg gjera om det er kø?",
          "reply": "Vent og følg beskjedane frå personalet. Ikkje stress andre."
        },
        {
          "kind": "joke",
          "q": "Går klokka dykkar fortare på fredag?",
          "a": "BIR-klokka er den einaste klokka i bygda som går fortare på fredag.",
          "follow": "Har ho fått bonus for det?",
          "reply": "Nei, men ho burde snart få overtidsbetalt."
        }
      ]
    }
  ],
  "kari": [
    {
      "id": "Stolen",
      "opening": "Sjå på denne stolen! Han har vore innom tre familiar og er framleis god å sitja på.",
      "branches": [
        {
          "kind": "learn",
          "q": "Han fortener vel ein fjerde familie?",
          "a": "Det synest eg òg. Litt omsorg er betre enn å kasta ein god stol.",
          "follow": "Kva ville du sjekka før du gav han vidare?",
          "reply": "At beina, setet og festet er stabile.",
          "alternate": "Eg kjenner nokon som kunne likt han.",
          "alternateReply": "Det var akkurat det eg håpa på!"
        },
        {
          "kind": "challenge",
          "q": "Kan ein øydelagd stol leverast som brukbar?",
          "a": "Er han ustabil, må han reparerast før nokon brukar han.",
          "follow": "Kva sjekkar du først?",
          "reply": "Eg ser om beina og setet er stabile."
        },
        {
          "kind": "joke",
          "q": "Har stolen fleire vener enn deg?",
          "a": "Stolen har meir sosialt nettverk enn meg.",
          "follow": "Kan han fortelja kven som har sete der?",
          "reply": "Nei, han er ein av dei få i bygda som kan halda på ein løyndom."
        }
      ]
    },
    {
      "id": "Kvalitet",
      "opening": "Kva gjer ein ting verd å ta vare på?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva kjenneteiknar ein god ombruksgjenstand?",
          "a": "Heile, reine ting med bruksverdi er gode ombrukskandidatar.",
          "follow": "Bør eg vaska han før levering?",
          "reply": "Ja, rein og heil er eit godt utgangspunkt."
        },
        {
          "kind": "challenge",
          "q": "Er nostalgisk verdi nok?",
          "a": "Nostalgi er ikkje det same som god tilstand.",
          "follow": "Kva om tingen ikkje fungerer lenger?",
          "reply": "Vurder reparasjon eller rett avfallsmottak."
        },
        {
          "kind": "joke",
          "q": "Har du eit døme på ein ting som har pensjonert seg?",
          "a": "Ei gammal vekkerklokke har pensjonert seg frå arbeidslivet.",
          "follow": "Saknar vekkerklokka jobben sin?",
          "reply": "Ho ringjer framleis klokka sju, av rein vane."
        }
      ]
    },
    {
      "id": "Mysteriet",
      "opening": "Nokon leverte 17 like koppar.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kan 17 like koppar vera nyttige for nokon?",
          "a": "Eit komplett sett kan vera attraktivt for ein ny eigar.",
          "follow": "Kva om ein av dei har sprekkar?",
          "reply": "Sorter den skadde koppen etter materialet og lokal rettleiing."
        },
        {
          "kind": "challenge",
          "q": "Trur du koppane er eit teikn frå verdsrommet?",
          "a": "Eg trur ikkje det er eit teikn frå verdsrommet.",
          "follow": "Har du undersøkt undersida?",
          "reply": "Ja. Det står ein heilt jordnær produsent der."
        },
        {
          "kind": "joke",
          "q": "Kven treng 17 kaffikoppar?",
          "a": "Dei tilhøyrde sikkert arbeidsgruppa for kaffipausar.",
          "follow": "Var det kaffipauseutvalet?",
          "reply": "Ja, dei brukte 16 koppar og den siste til møtereferatet."
        }
      ]
    }
  ],
  "roger": [
    {
      "id": "Batteri",
      "opening": "Eg fann eit gammalt batteri mellom restavfallet i dag. Det er ikkje der det høyrer heime.",
      "branches": [
        {
          "kind": "learn",
          "q": "Det må vel leverast separat hos deg?",
          "a": "Ja. Batteri skal til eige mottak.",
          "follow": "Kva om batteriet er skadd?",
          "reply": "Sei frå til personalet og følg rettleiinga deira.",
          "alternate": "Eg skal halda batteria for seg sjølve.",
          "alternateReply": "Takk! Då har du gjort jobben min enklare."
        },
        {
          "kind": "challenge",
          "q": "Kan eit flatt batteri gå i restavfallet?",
          "a": "Det høyrer ikkje heime i vanleg restavfall.",
          "follow": "Kvifor er det viktig å skilja det ut?",
          "reply": "Batteri kan innehalda skadelege stoff og innebera brannfare."
        },
        {
          "kind": "joke",
          "q": "Har du møtt eit batteri med sterke meiningar?",
          "a": "Batteriet var flatt, men hadde sterke meiningar.",
          "follow": "Kva meinte batteriet?",
          "reply": "At det var utlada, ikkje utbrent."
        }
      ]
    },
    {
      "id": "Måling",
      "opening": "Ein spann med målingsrestar. Kva no?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvar leverer eg målingsrestar?",
          "a": "Målingsrestar kan vera farleg avfall; spør mottaket ved tvil.",
          "follow": "Bør eg la målinga vera i originalemballasjen?",
          "reply": "Ja, om mogleg; merkinga hjelper oss å identifisera innhaldet."
        },
        {
          "kind": "challenge",
          "q": "Kan eg tømma spannet i avløpet?",
          "a": "Ikkje hell restane i avløpet.",
          "follow": "Kva om eg ikkje veit kva måling det er?",
          "reply": "Ikkje bland innhaldet. Spør oss på mottaket."
        },
        {
          "kind": "joke",
          "q": "Har de ein container for kommunal gråmåling?",
          "a": "Eg har endå ikkje funne containeren for kommunal gråmåling av røynda.",
          "follow": "Kva farge er ho?",
          "reply": "Ho skiftar frå grå til mørkegrå når budsjettet kjem."
        }
      ]
    },
    {
      "id": "EE",
      "opening": "Eg fekk inn ein radio frå 1982.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor sorterer me radioar separat?",
          "a": "Elektrisk avfall inneheld materiale som kan vinnast att.",
          "follow": "Kan dei gamle delane brukast på nytt?",
          "reply": "Nokre materiale kan gjenvinnast, og brukbare apparat kan ha ombruksverdi."
        },
        {
          "kind": "challenge",
          "q": "Er ein radio som ikkje spelar restavfall?",
          "a": "At radioen er taus, betyr ikkje at han er vanleg restavfall.",
          "follow": "Kva med leidningen?",
          "reply": "Lever elektrisk utstyr med tilhøyrande leidning til rett mottak."
        },
        {
          "kind": "joke",
          "q": "Kva ventar den gamle radioen på?",
          "a": "Han står framleis på vent for å spela siste nyheitssending.",
          "follow": "Har han fått inn Fjordbyen Tidende?",
          "reply": "Berre eit innslag om at det snart kjem eit nytt innslag."
        }
      ]
    }
  ],
  "peder": [
    {
      "id": "Papp",
      "opening": "Pappesker med luft i fyller Tanja overraskande fort.",
      "branches": [
        {
          "kind": "learn",
          "q": "Eg kan bretta eskene flate først?",
          "a": "Akkurat! Då fraktar du papp i staden for luft.",
          "follow": "Kva med plasten inni eskene?",
          "reply": "Ta han ut og sorter separat.",
          "alternate": "Då sparer eg vel ein ekstra tur?",
          "alternateReply": "Det kan du. Luft er dårleg nyttelast."
        },
        {
          "kind": "challenge",
          "q": "Kan eg berre stabla heile esker høgt?",
          "a": "Å stapla papp opp til månen er ikkje ein logistikkplan.",
          "follow": "Kvifor er flatpakking betre?",
          "reply": "Ho reduserer luftvolumet mellom eskene."
        },
        {
          "kind": "joke",
          "q": "Har du bygd noko av papp?",
          "a": "Eg bygde ein pappby. Han vart regulert til kontor.",
          "follow": "Kva skjedde med pappbyen?",
          "reply": "Regulerings-Rolf kravde eit fortau av kartong."
        }
      ]
    },
    {
      "id": "Emballasje",
      "opening": "Er all plast det same?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor må ulike plasttypar sorterast ulikt?",
          "a": "Plasttypar og bruksområde varierer; følg lokal sorteringsrettleiing.",
          "follow": "Kor finn eg rett sorteringskategori?",
          "reply": "Bruk lokal sorteringsrettleiing, eller spør mottaket."
        },
        {
          "kind": "challenge",
          "q": "Er ei plastbøtte plastemballasje?",
          "a": "Plastprodukt er ikkje nødvendigvis plastemballasje.",
          "follow": "Kva om eg ikkje veit kva slags plast det er?",
          "reply": "Spør før du kastar, heller enn å gjetta."
        },
        {
          "kind": "joke",
          "q": "Har du sett emballasje rundt emballasje?",
          "a": "Eg pakka inn ei pakke med emballasje for emballasje.",
          "follow": "Kva var den inste pakka?",
          "reply": "Ei lita lapp: «Opnast varsamt». Me var svært varsame."
        }
      ]
    },
    {
      "id": "Papir",
      "opening": "Knut leverte eit referat på 88 sider.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kan Knut sitt referat gjenvinnast?",
          "a": "Papir kan materialgjenvinnast når det er sortert rett.",
          "follow": "Kva er betre enn å gjenvinna unødvendige utskrifter?",
          "reply": "Å unngå dei i utgangspunktet når det er praktisk."
        },
        {
          "kind": "challenge",
          "q": "Er det miljøvenleg å skriva ut alt først?",
          "a": "Mindre papirbruk er ofte betre enn meir papirgjenvinning.",
          "follow": "Korleis kan Knut redusera papirbruken?",
          "reply": "Samla informasjonen, og skriv ut berre det som trengst."
        },
        {
          "kind": "joke",
          "q": "Kva stod på siste sida?",
          "a": "Side 88 var ei innkalling til eit møte om side 1.",
          "follow": "Kom det eit nytt referat etterpå?",
          "reply": "Ja. Det vart levert i eigen pappeske."
        }
      ]
    }
  ],
  "arne": [
    {
      "id": "Trevirke",
      "opening": "Den planken er impregnert, den andre er vanleg tre. Dei skal ikkje i same container.",
      "branches": [
        {
          "kind": "learn",
          "q": "Då held eg dei frå kvarandre. Kvar skal den impregnerte?",
          "a": "Til mottaket for impregnert tre.",
          "follow": "Kva om eg ikkje kjenner att behandlinga?",
          "reply": "Hald det skilt og spør oss.",
          "alternate": "Då spør eg før eg kastar.",
          "alternateReply": "Det er nett slik eg likar at folk leverer."
        },
        {
          "kind": "challenge",
          "q": "Kan eg kjenna att impregnert tre berre på fargen?",
          "a": "Fargen åleine er ikkje eit sikkert kjenneteikn.",
          "follow": "Kvifor ikkje?",
          "reply": "Farge og utsjånad kan endra seg med alder og behandling."
        },
        {
          "kind": "joke",
          "q": "Har du sett ein plank med lang kommunal karriere?",
          "a": "Den planken har vore med i fleire kommunale prosjekt enn rådmannen.",
          "follow": "Kva var siste jobben hans?",
          "reply": "Mellombels sperring. Han hadde vore mellombels sidan 1994."
        }
      ]
    },
    {
      "id": "Stein",
      "opening": "Ein stein er tung sjølv om han ser liten ut.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor blir hengaren fort overlast med stein?",
          "a": "Tunge massar kan raskt fylla nyttelasta.",
          "follow": "Kva bør eg sjekka før eg lastar?",
          "reply": "Tillaten nyttelast for hengaren og grensene for bil og vogntog."
        },
        {
          "kind": "challenge",
          "q": "Kan eg vurdera vekta berre etter volum?",
          "a": "Volum seier ikkje nok om vekta.",
          "follow": "Korleis får eg betre oversikt?",
          "reply": "Veg lasta eller bruk pålitelege vektopplysningar."
        },
        {
          "kind": "joke",
          "q": "Har nokon prøvd å kalla tung stein lett?",
          "a": "Ein kunde kalla steinen lettklinker. Steinen protesterte.",
          "follow": "Kva svarte du kunden?",
          "reply": "At me dessverre ikkje veg avfall etter sjølvkjensle."
        }
      ]
    },
    {
      "id": "Last",
      "opening": "Kva er den største feilen ved lasting?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva bør eg kontrollera før køyring?",
          "a": "Kontroller vektgrenser, lastfordeling og sikring.",
          "follow": "Er det nok å sjekka totalvekta?",
          "reply": "Nei, lastfordeling, kuletrykk og sikring må òg vera forsvarlege."
        },
        {
          "kind": "challenge",
          "q": "Held det å leggja presenning over alt?",
          "a": "Ein presenning erstattar ikkje forsvarleg lastsikring.",
          "follow": "Kva er presenninga då god for?",
          "reply": "Ho kan skjerma lasta, men erstattar ikkje rett lastsikring."
        },
        {
          "kind": "joke",
          "q": "Kan Tanja halda lasta på plass med tankekraft?",
          "a": "Tanja har ikkje mastergrad i telekinese.",
          "follow": "Kva karakter fekk ho i telekinese?",
          "reply": "Ikkje bestått. Ho fekk stroppar til jul."
        }
      ]
    }
  ],
  "sissel": [
    {
      "id": "Hage",
      "opening": "Kvist-Kari kjem med tredje hagelasset sitt. Ho har visst ei heil skogstripe bak huset.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva gjer de med all kvisten hennar?",
          "a": "Hageavfall kan nyttast som råstoff til kompost og jordprodukt.",
          "follow": "Kva med pottene som følgjer med?",
          "reply": "Dei må sorterast separat.",
          "alternate": "Kari burde snart få fast plass i køen.",
          "alternateReply": "Ho er blitt svært godt kjend med mottaket."
        },
        {
          "kind": "challenge",
          "q": "Kan plastpottene liggja saman med greinene?",
          "a": "Plastpotter høyrer ikkje automatisk saman med hageavfallet.",
          "follow": "Kva gjer eg med pottene?",
          "reply": "Sorter dei etter lokale reglar for materialet."
        },
        {
          "kind": "joke",
          "q": "Har hagen til Kari fått eige postnummer?",
          "a": "Eg trur hagen hennar har fått eige postnummer.",
          "follow": "Kven leverer posten der?",
          "reply": "Petra. Ho kjem framleis ikkje gjennom hekken."
        }
      ]
    },
    {
      "id": "Sofa",
      "opening": "Kva er ein sofa når ingen vil ha han?",
      "branches": [
        {
          "kind": "learn",
          "q": "Når er ein sofa eigna for ombruk?",
          "a": "Ombruk er best når møbelet faktisk kan brukast vidare.",
          "follow": "Kva med ein rein sofa som kan reparerast?",
          "reply": "Spør ombruksmottaket; dei vurderer om han har praktisk bruksverdi."
        },
        {
          "kind": "challenge",
          "q": "Blir sofaen brukbar berre fordi eg vil gi han bort?",
          "a": "Ein skiten og øydelagd sofa blir ikkje ombruk av ønskjetenking.",
          "follow": "Kva gjer eg dersom han er øydelagd?",
          "reply": "Lever han på rett mottak etter lokal sortering."
        },
        {
          "kind": "joke",
          "q": "Er ein kassert sofa eit sitjande problem?",
          "a": "Eit sitjande problem.",
          "follow": "Korleis løyser de eit sitjande problem?",
          "reply": "Me ber det reisa seg. Når det ikkje går, hentar me rett utstyr."
        }
      ]
    },
    {
      "id": "Rest",
      "opening": "Kva meiner du restavfall eigentleg er?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva er eigentleg restavfall?",
          "a": "Restavfall er det som står att etter rett sortering.",
          "follow": "Kva bør eg gjera før eg brukar restcontaineren?",
          "reply": "Sjekk om noko har eige mottak, kan gjenvinnast eller brukast om att."
        },
        {
          "kind": "challenge",
          "q": "Kan eg kasta alt eg er usikker på der?",
          "a": "Det er ikkje ein universell kategori for alt me ikkje gidd sortera.",
          "follow": "Kven spør eg dersom eg er i tvil?",
          "reply": "Ein av oss på mottaket."
        },
        {
          "kind": "joke",
          "q": "Kan eg levera dårleg samvit?",
          "a": "Eg prøvde å sortera dårleg samvit. Fekk avslag.",
          "follow": "Kva container passar i så fall?",
          "reply": "Ingen. Du får heller ein ny sjanse til å sortera."
        }
      ]
    }
  ],
  "mayor": [
    {
      "id": "Strategi",
      "opening": "Me skal lansera ein tilhengjarstrategi. Førebels har me tittelen og tre møteinnkallingar.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva skal strategien løysa for oss med hengar?",
          "a": "Betre tilkomst og tenester, håpar eg. Me må byrja med brukarane.",
          "follow": "Kven skal ha ansvaret?",
          "reply": "Det må avklarast før vedtaket.",
          "alternate": "Eg vil heller ha ein god vaskeplass enn eit fint dokument.",
          "alternateReply": "Eit praktisk innspel! Eg skal prøva å halda det under éi side."
        },
        {
          "kind": "challenge",
          "q": "Treng me ikkje pengar og ansvarlege personar?",
          "a": "Ein strategi utan ressursar er berre ord.",
          "follow": "Kven har ansvar for gjennomføringa?",
          "reply": "Det må stå i handlingsdelen, ikkje berre i føreordet."
        },
        {
          "kind": "joke",
          "q": "Skal tilhengjarane òg få eigne tilhengjarar?",
          "a": "Visjonen er at alle skal ha tilhengjar innan 2045, også tilhengjarane.",
          "follow": "Kven skal skriva søknaden deira?",
          "reply": "Tanja er føreslått som høyringsinstans. Ho har god lastekapasitet."
        }
      ]
    },
    {
      "id": "Kake",
      "opening": "Kaka kjem ikkje gjennom døra.",
      "branches": [
        {
          "kind": "learn",
          "q": "Har de målt døra før de bestilte kaka?",
          "a": "Mål transportvegen før du bestiller store ting.",
          "follow": "Kva kan de gjera no?",
          "reply": "Vurder å dela kaka eller finna ein større, trygg inngang."
        },
        {
          "kind": "challenge",
          "q": "Vil de verkeleg byggja om rådhuset for kaka?",
          "a": "Å utvida rådhuset for éi kake er neppe forholdsmessig.",
          "follow": "Kva er den rimelegaste løysinga?",
          "reply": "Å tilpassa kaka. Det er ikkje kvar dag eg seier det om eit kommunalt prosjekt."
        },
        {
          "kind": "joke",
          "q": "Kan de få dispensasjon frå marsipanen?",
          "a": "Me søkjer dispensasjon frå marsipanen.",
          "follow": "Kven er klageinstans?",
          "reply": "Vaffel-Vigdis. Ho har både kompetanse og kniv."
        }
      ]
    },
    {
      "id": "Møte",
      "opening": "Me har etablert eit møte om møtekultur.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva kan gjera møta kortare?",
          "a": "Ei tydeleg sakliste kan gjera møte kortare.",
          "follow": "Kva bør stå på saklista?",
          "reply": "Sak, føremål, ansvarleg og kva avgjerd ein treng."
        },
        {
          "kind": "challenge",
          "q": "Kan de ikkje berre avlysa unødvendige møte?",
          "a": "Eit møte er ikkje alltid nødvendig.",
          "follow": "Korleis avgjer de om møtet trengst?",
          "reply": "Spør om saka kan løysast med ei kort melding eller avgjerd."
        },
        {
          "kind": "joke",
          "q": "Kva vedtok de sist?",
          "a": "Me vedtok einstemmig å utsetja vedtaket om å utsetja.",
          "follow": "Når skal de vedta utsetjinga?",
          "reply": "Etter neste møte om tidsbruk. Eg høyrer det sjølv."
        }
      ]
    }
  ],
  "knut": [
    {
      "id": "Vedlegg",
      "opening": "Vedlegg nummer fire manglar vedlegget sitt. Eg har skrive eit notat om det.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kan du ikkje berre finna vedlegget?",
          "a": "Jo. Eg må halda oversikt over kva versjon som høyrer til saka.",
          "follow": "Kva skjer om feil versjon kjem til møtet?",
          "reply": "Då må me avklara dokumentgrunnlaget før avgjerda.",
          "alternate": "Då droppar me vel notatet om notatet?",
          "alternateReply": "Eg skal vurdera å ikkje skriva det."
        },
        {
          "kind": "challenge",
          "q": "Gjer fleire vedlegg saka klarare?",
          "a": "Fleire dokument betyr ikkje meir klarleik.",
          "follow": "Kva kan de kutta?",
          "reply": "Dobbeltinformasjon og vedlegg utan relevans for avgjerda."
        },
        {
          "kind": "joke",
          "q": "Har du skrive referat frå lesinga av referatet?",
          "a": "Eg har laga eit referat frå lesinga av referatet.",
          "follow": "Kven skal godkjenna det?",
          "reply": "Referatlesingsutvalet. Eg har ikkje fått svar enno."
        }
      ]
    },
    {
      "id": "Kaffi",
      "opening": "Me må avklara kaffipausen.",
      "branches": [
        {
          "kind": "learn",
          "q": "Er kaffipausar nyttige for arbeidet?",
          "a": "Pauser kan støtta konsentrasjon.",
          "follow": "Korleis unngår me at pausen blir eit langt møte?",
          "reply": "Avtal ei kort pause og la folk velja sjølve kva dei snakkar om."
        },
        {
          "kind": "challenge",
          "q": "Treng kaffipausen verkeleg eiga prosjektgruppe?",
          "a": "Kaffipausen treng neppe prosjektgruppe.",
          "follow": "Kven kan avgjera når me tek pause?",
          "reply": "Dei som skal drikka kaffien, tenkjer eg."
        },
        {
          "kind": "joke",
          "q": "Kven leier kaffiprosjektet?",
          "a": "Termosen er mellombels prosjektleiar.",
          "follow": "Har termosen budsjettansvar?",
          "reply": "Berre for varmt vatn. Han er svært varsam med investeringane."
        }
      ]
    },
    {
      "id": "Sofa",
      "opening": "Kontorstolen min knirkar under høyring.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva kan gjera kontorstolen betre å sitja i?",
          "a": "Ein ergonomisk arbeidsplass bør kunna tilpassast brukaren.",
          "follow": "Kva om han er defekt?",
          "reply": "Be om vedlikehald eller ei fungerande erstatning."
        },
        {
          "kind": "challenge",
          "q": "Kan knirking reknast som ei høyringsfråsegn?",
          "a": "Knirking er ikkje ei høyringsfråsegn.",
          "follow": "Korleis reagerte utvalet?",
          "reply": "Dei bad om eit skriftleg innspel. Stolen var taus."
        },
        {
          "kind": "joke",
          "q": "Kva sa stolen då han bad om ordet?",
          "a": "Stolen bad om talet.",
          "follow": "Fekk han taletid?",
          "reply": "Tre sekund. Så sette nokon seg på han."
        }
      ]
    }
  ],
  "camilla": [
    {
      "id": "Grill",
      "opening": "Grillen har fått kønummer. Gjesten på plass sju meiner han var først.",
      "branches": [
        {
          "kind": "learn",
          "q": "Har de ei ordning for å dela grilltida?",
          "a": "Me brukar ei enkel turordning.",
          "follow": "Kva om nokon treng lang tid?",
          "reply": "Då avtalar me det før neste gjest skal bruka han.",
          "alternate": "Eg vil helst sleppa grillkø på ferie.",
          "alternateReply": "Det er nettopp difor me prøver å gjera ordninga enkel."
        },
        {
          "kind": "challenge",
          "q": "Treng de ein app for grillkøen?",
          "a": "Ein app er ikkje alltid betre enn ein tydeleg beskjed.",
          "follow": "Kva brukar de i staden?",
          "reply": "Ei enkel tavle med turordning."
        },
        {
          "kind": "joke",
          "q": "Har grillane byrja å klaga på kvarandre?",
          "a": "Grill nummer to har klaga på grill nummer ein.",
          "follow": "Kva gjeld klagen?",
          "reply": "Grill nummer to meiner han får kaldare pølser."
        }
      ]
    },
    {
      "id": "Fjordutsikt",
      "opening": "Gjesten vil ha fjordutsikt i alle retningar.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis vel du plass med best utsikt?",
          "a": "Plassering og orientering påverkar utsikta.",
          "follow": "Kva bør gjesten tenkja på i tillegg?",
          "reply": "Trygg plassering, tilkomst og omsyn til naboane."
        },
        {
          "kind": "challenge",
          "q": "Kan du flytta fjorden for ein gjest?",
          "a": "Me kan ikkje flytta fjorden for ein booking.",
          "follow": "Kva kan du faktisk flytta?",
          "reply": "Eg kan tilby ein annan ledig plass."
        },
        {
          "kind": "joke",
          "q": "Har du vurdert roterande campingvogn?",
          "a": "Eg har foreslått roterande campingvogn.",
          "follow": "Korleis unngår gjestene å bli svimle?",
          "reply": "Me roterer berre når dei søv. Nei då, me held oss til vanlege plassar."
        }
      ]
    },
    {
      "id": "Last",
      "opening": "Ein gjest vil frakta halve campingplassen.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva bør gjesten sjekka før alt blir lasta?",
          "a": "Sjekk nyttelast og sikring før avreise.",
          "follow": "Korleis finn han nyttelasta?",
          "reply": "Sjå vognkort og produsentopplysningar, og veg utstyret ved behov."
        },
        {
          "kind": "challenge",
          "q": "Kan ein berre anslå at alt er lett?",
          "a": "Campingutstyr veg ofte meir enn du trur.",
          "follow": "Kva er eit typisk problem?",
          "reply": "Mange små ting kan til saman bli tunge."
        },
        {
          "kind": "joke",
          "q": "Kan ferieminne ha vekt?",
          "a": "Han har pakka eit ekstra ferieminne på 200 kilo.",
          "follow": "Kva veg det tyngste ferieminnet?",
          "reply": "Ei våt markise og tre posar med steinar frå fjorden."
        }
      ]
    }
  ],
  "frode": [
    {
      "id": "Fangst",
      "opening": "Eg fekk ein fisk som var større enn Tanja. Nesten. I alle fall etter mi eiga måling.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva målte du med, Frode?",
          "a": "Med måleband, sjølvsagt. Men historia har vakse litt sidan i går.",
          "follow": "Kor stor var han eigentleg?",
          "reply": "Eg burde ha teke eit bilete ved sida av målebandet.",
          "alternate": "Tanja krev kontrollmåling.",
          "alternateReply": "Ho får stå stille. Fisk er verre."
        },
        {
          "kind": "challenge",
          "q": "Kan du stola på minnet om storleiken?",
          "a": "Eit minne er ikkje eit måleinstrument.",
          "follow": "Kor stor var han første gongen du målte?",
          "reply": "Mindre enn i dag. Eg skal finna målebandet."
        },
        {
          "kind": "joke",
          "q": "Treng fisken eiga parkering?",
          "a": "Fisken krev no eige parkeringsbevis.",
          "follow": "Betaler han parkeringsavgift?",
          "reply": "Han har ikkje råd. All kapitalen hans er bunden i skjel."
        }
      ]
    },
    {
      "id": "Fjord",
      "opening": "Kvifor er fjorden så djup?",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis vart fjorden danna?",
          "a": "Isbrear forma mange norske fjordar gjennom erosjon.",
          "follow": "Kvifor kan han vera djupare innanfor munningen?",
          "reply": "Isen eroderte landskapet ulikt og kunne grava ut djupe basseng."
        },
        {
          "kind": "challenge",
          "q": "Var det eitt jordskjelv som laga fjorden?",
          "a": "Det var ikkje eitt enkelt jordskjelv som laga alle fjordane.",
          "follow": "Kva rolle hadde breane?",
          "reply": "Dei skurte og grov gjennom landskapet over lang tid."
        },
        {
          "kind": "joke",
          "q": "Var det ein gigantisk tilhengjar som grov fjorden?",
          "a": "Ein gigantisk tilhengjar rygga visst feil.",
          "follow": "Kven køyrde?",
          "reply": "Noldusen Nils påstår det var bestefar hans. Geologane er usamde."
        }
      ]
    },
    {
      "id": "Tau",
      "opening": "Tau er viktigare enn folk trur.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva kjenneteiknar eit eigna tau?",
          "a": "Rett knute og utstyr må passa føremålet.",
          "follow": "Kva sjekkar du før bruk?",
          "reply": "Slitasje, dimensjon, bruksområde og relevant belastningsgrense."
        },
        {
          "kind": "challenge",
          "q": "Kan eg bruka eit slite tau til kritisk sikring?",
          "a": "Eit slite tau bør ikkje brukast til kritisk sikring.",
          "follow": "Kva brukar eg i staden?",
          "reply": "Godkjent og uskadd utstyr som passar oppgåva."
        },
        {
          "kind": "joke",
          "q": "Kan du knyta fast ei meining?",
          "a": "Eg knytte eit tau til ei meining. Det heldt ikkje.",
          "follow": "Kva meining var det?",
          "reply": "At fisken var fem meter. Ho gleid ut av knuten."
        }
      ]
    }
  ],
  "svein": [
    {
      "id": "Felt",
      "opening": "Ein bil med hengar venta med å køyra forbi meg i bakken til det var god plass.",
      "branches": [
        {
          "kind": "learn",
          "q": "Det var fint gjort. Korleis deler me vegen best?",
          "a": "Vent til både bilen og Tanja kjem forbi med god avstand. Eg har ikkje lyst til å helsa på hengarkarmen med olbogen.",
          "follow": "Kva om det ikkje er plass til å passera?",
          "reply": "Då ventar du. Og om du tek servicepatruljen: Bilverkstaden først, Fjordbrua etterpå.",
          "alternate": "Eg har ikkje så dårleg tid at eg må pressa meg forbi.",
          "alternateReply": "Det set me på to hjul pris på."
        },
        {
          "kind": "challenge",
          "q": "Eig nokon av oss vegen åleine?",
          "a": "Ingen trafikant eig vegen åleine.",
          "follow": "Korleis løyser me konflikt i tronge parti?",
          "reply": "Slepp gassen og la syklisten halda lina si. På servicepatruljen må du stoppa bilen i det merkte feltet ved Fjordbrua før du leverer."
        },
        {
          "kind": "joke",
          "q": "Kan sykkelklubben dra Tanja?",
          "a": "Me vurderer tilhengjar med sykkelklubb som motor.",
          "follow": "Kven får vera styrmann?",
          "reply": "Ingen, før dei har funne ut korleis dei skal bremsa."
        }
      ]
    },
    {
      "id": "Pumpe",
      "opening": "Pumpefeil midt i rittet.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis finn eg rett dekktrykk?",
          "a": "Rett dekktrykk avheng av dekk, underlag og belastning.",
          "follow": "Kvar ser eg kva dekket toler?",
          "reply": "På dekket og i produsentens rettleiing; ta omsyn til last og underlag."
        },
        {
          "kind": "challenge",
          "q": "Er mest mogleg luft alltid best?",
          "a": "Maksimalt trykk er ikkje alltid optimalt trykk.",
          "follow": "Kva kan for høgt trykk gjera?",
          "reply": "Det kan gi dårlegare komfort og grep på ujamnt underlag."
        },
        {
          "kind": "joke",
          "q": "Kan du pumpa opp lagmoralen?",
          "a": "Eg pumpa opp lagmoralen. Det hjelpte litt.",
          "follow": "Kva trykk brukar du?",
          "reply": "To vaflar per syklist. Ingen har klaga på lekkasje."
        }
      ]
    },
    {
      "id": "Bakke",
      "opening": "Kvifor blir det så tungt oppover?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor krev oppoverbakken meir energi?",
          "a": "Tyngdekrafta krev arbeid når du vinn høgd.",
          "follow": "Kva skjer med energibruken når eg aukar høgda?",
          "reply": "Du må gjera meir arbeid mot tyngdekrafta."
        },
        {
          "kind": "challenge",
          "q": "Forsvinn bakken om sykkelen blir lettare?",
          "a": "Ein lettare sykkel fjernar ikkje bakken.",
          "follow": "Kva endrar seg då?",
          "reply": "Du treng mindre energi for å løfta ei mindre masse same høgde."
        },
        {
          "kind": "joke",
          "q": "Er bakken eit treningssenter?",
          "a": "Bakken har søkt om status som treningssenter.",
          "follow": "Kva kostar medlemskapet?",
          "reply": "Berre litt sveitte. Nedoverbakken er inkludert."
        }
      ]
    }
  ],
  "post": [
    {
      "id": "Adresse",
      "opening": "Pakken er adressert til «Fjordbyen». Det er heile adressa.",
      "branches": [
        {
          "kind": "learn",
          "q": "Då manglar du vel både gate og husnummer?",
          "a": "Ja. Eg treng ei adresse eller ein stad eg kan identifisera sikkert.",
          "follow": "Kan avsendaren stadfesta kvar han skal?",
          "reply": "Det er betre å spørja enn å levera feil.",
          "alternate": "Tanja kan ikkje køyra rundt til alle husa heller.",
          "alternateReply": "Nei, då hadde me fått ein svært lang dag."
        },
        {
          "kind": "challenge",
          "q": "Kan du lukta deg fram til husnummeret?",
          "a": "Eg kan ikkje gjetta husnummer på lukta.",
          "follow": "Kva brukar du i staden?",
          "reply": "Adresseopplysningar og kart."
        },
        {
          "kind": "joke",
          "q": "Er pakken adressert til heile bygda?",
          "a": "Pakke til alle. Mottakar: kommunen.",
          "follow": "Kven tek imot han?",
          "reply": "Ordføraren har oppretta mottaksutval. Pakken ventar."
        }
      ]
    },
    {
      "id": "Retur",
      "opening": "Pakken har vore tre gonger til same hus.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis unngår de feil med returpakkar?",
          "a": "Klår returmerking reduserer feil.",
          "follow": "Kva bør stå på returetiketten?",
          "reply": "Rett mottakar og dei opplysningane transportøren krev."
        },
        {
          "kind": "challenge",
          "q": "Skal de senda han fjerde gong utan å endra noko?",
          "a": "Å senda han ein fjerde gong utan endring hjelper lite.",
          "follow": "Kva må rettast først?",
          "reply": "Finn ut kvifor pakken kom tilbake."
        },
        {
          "kind": "joke",
          "q": "Har pakken fått stamkundekort?",
          "a": "Pakken har no fått stamkundekort.",
          "follow": "Kva får han etter ti turar?",
          "reply": "Ein gratis tur tilbake til avsendaren."
        }
      ]
    },
    {
      "id": "Vekt",
      "opening": "Denne eska er overraskande tung.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor er vektopplysningar viktige?",
          "a": "Vekt og mål er viktige for transportplanlegging.",
          "follow": "Kva om eska er for tung for meg å løfta?",
          "reply": "Bruk hjelpemiddel eller be om hjelp; unngå uforsvarlege løft."
        },
        {
          "kind": "challenge",
          "q": "Er ei lita eske alltid lett?",
          "a": "Små pakkar kan innehalda tunge materiale.",
          "follow": "Korleis sjekkar du?",
          "reply": "Eg veg henne dersom vekta er usikker."
        },
        {
          "kind": "joke",
          "q": "Kva slags fjører ligg i eska?",
          "a": "Det står fjør på eska. Eg trur det er jernfjører.",
          "follow": "Kan ho hoppa av Tanja?",
          "reply": "Berre dersom eg gløymer lastsikringa. Det skal eg ikkje."
        }
      ]
    }
  ],
  "clown": [
    {
      "id": "Sirkus",
      "opening": "Eg har eit sirkus, men inga scene. Kassa med kostyma ventar på transport.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva treng du hjelp til å flytta?",
          "a": "Utstyret må sorterast og fraktast med eigna transport.",
          "follow": "Kva ville du lasta først?",
          "reply": "Eg ville byrja med vekt og form, ikkje fargen.",
          "alternate": "Tanja er kanskje litt for lita til heile sirkuset.",
          "alternateReply": "Ho kunne ha teke ein klovnenase eller to."
        },
        {
          "kind": "challenge",
          "q": "Kan Tanja brukast som sirkustelt?",
          "a": "Tanja er ikkje eit godkjent sirkustelt.",
          "follow": "Kva kan ho brukast til?",
          "reply": "Å frakta rekvisittar, innanfor grensene hennar."
        },
        {
          "kind": "joke",
          "q": "Kor mange klovnar har du på laget?",
          "a": "Ti klovnar, éin Tanja og absolutt ingen plan.",
          "follow": "Kven er ansvarleg for planen?",
          "reply": "Den ellevte. Han gløymde å koma."
        }
      ]
    },
    {
      "id": "Ballong",
      "opening": "Ballongen min er trist.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor utvidar ein ballong seg i varme?",
          "a": "Luft utvidar seg ved oppvarming når trykket tillèt det.",
          "follow": "Kva skjer om trykket blir for høgt?",
          "reply": "Materialet kan ryka, så ballongen kan sprekkja."
        },
        {
          "kind": "challenge",
          "q": "Har ballongen faktisk kjensler?",
          "a": "Ein ballong har ikkje eigne kjensler.",
          "follow": "Kvifor ser han så trist ut?",
          "reply": "Eg teikna eit surt andlet på han."
        },
        {
          "kind": "joke",
          "q": "Har han søkt om oppblåst sjølvkjensle?",
          "a": "Han har søkt om oppblåst sjølvkjensle.",
          "follow": "Fekk han søknaden godkjend?",
          "reply": "Nei, han sprakk under intervjuet."
        }
      ]
    },
    {
      "id": "Nase",
      "opening": "Raud nase eller refleksvest?",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis kan du vera synleg nær trafikken?",
          "a": "Synlegheit er viktig nær trafikk.",
          "follow": "Kva med når det blir mørkt?",
          "reply": "Bruk eigna refleks og lys, og hald deg på ein trygg stad."
        },
        {
          "kind": "challenge",
          "q": "Er ein raud nase nok som refleks?",
          "a": "Ein klovnenase erstattar ikkje tryggleiksutstyr.",
          "follow": "Kva bør du ha i tillegg?",
          "reply": "Rett synlegheitsutstyr og trygg avstand frå vegen."
        },
        {
          "kind": "joke",
          "q": "Har nasen din kommunal godkjenning?",
          "a": "Eg har ein refleksnase med eiga kommunal godkjenning.",
          "follow": "Kva står i vedtaket?",
          "reply": "Nasen skal ikkje brukast som blinklys."
        }
      ]
    }
  ],
  "satire": [
    {
      "id": "Utval",
      "opening": "Utvalet skal vurdera om me treng eit utval. Ingen veit kva dei skal koma fram til.",
      "branches": [
        {
          "kind": "learn",
          "q": "Har nokon skrive eit klart mandat?",
          "a": "Eit godt mandat seier kva som skal løysast, av kven og innan når.",
          "follow": "Kva om dei berre opprettar endå ei gruppe?",
          "reply": "Då bør me spørja om dei nærmar seg ei løysing.",
          "alternate": "Det er nesten for godt til å vera satire.",
          "alternateReply": "Verkelegheita skriv fortare enn eg gjer."
        },
        {
          "kind": "challenge",
          "q": "Kan eit utval bli eit mål i seg sjølv?",
          "a": "Prosessar må ha eit føremål utover seg sjølve.",
          "follow": "Kva ville du endra?",
          "reply": "Avgrensa oppgåva og sett ein sluttdato."
        },
        {
          "kind": "joke",
          "q": "Har utvalet oppretta ei undergruppe?",
          "a": "Utvalet har oppretta ei undergruppe for sjølvinnsikt.",
          "follow": "Har gruppa funne sjølvinnsikta?",
          "reply": "Dei bad om ekstern konsulent. Det seier vel sitt."
        }
      ]
    },
    {
      "id": "Gate",
      "opening": "Me har bygd ein miljøgate utan gate.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva gjer ei gate til ein god stad?",
          "a": "God stadutvikling handlar om samanheng og brukskvalitet.",
          "follow": "Kva bør me sjå etter i praksis?",
          "reply": "Om folk kan gå trygt, opphalda seg der og nå måla sine."
        },
        {
          "kind": "challenge",
          "q": "Er miljøgate berre eit fint namn?",
          "a": "Eit fint namn er ikkje ein ferdig løysing.",
          "follow": "Kva må til for at omgrepet skal gi meining?",
          "reply": "Faktiske endringar i utforming og funksjon."
        },
        {
          "kind": "joke",
          "q": "Korleis er ei konseptuell gate?",
          "a": "Gata er i førebels konseptuell drift.",
          "follow": "Kan eg køyra på henne?",
          "reply": "Berre på konseptuell bensin."
        }
      ]
    },
    {
      "id": "Avis",
      "opening": "Fjordbyen Tidende har eit dementi før saka.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis sjekkar du om eit rykte stemmer?",
          "a": "Kjeldekritikk er viktig også i lokalnytt.",
          "follow": "Kva gjer du om kjelda er usikker?",
          "reply": "Seier at opplysninga ikkje er stadfesta og undersøker vidare."
        },
        {
          "kind": "challenge",
          "q": "Er rykte det same som dokumentasjon?",
          "a": "Eit rykte er ikkje dokumentasjon.",
          "follow": "Kva bør avisa publisera?",
          "reply": "Etterprøvbare opplysningar, med tydeleg skilje mellom fakta og kommentar."
        },
        {
          "kind": "joke",
          "q": "Kva blir morgondagens overskrift?",
          "a": "Overskrift: Ingen kommentar kommenterer ingen kommentar.",
          "follow": "Kven har kommentert saka?",
          "reply": "Ingen. Men ingen vil kommentera kvifor ingen kommenterer."
        }
      ]
    }
  ],
  "gunnar": [
    {
      "id": "Gaupen",
      "opening": "Jasså, Tanja. Gaupen er best. Eg ser ingen grunn til vidare diskusjon.",
      "branches": [
        {
          "kind": "learn",
          "q": "Best til kva, Gunnar? Eg skal jo berre på BIR.",
          "a": "Heh. Det kjem vel an på lasset. Men Gaupen har sjølvtillit.",
          "follow": "Skal me samanlikna faktisk nyttelast?",
          "reply": "Jau, det er meir nyttig enn å samanlikna logoane.",
          "alternate": "Tanja treng ikkje skryta for å få jobben gjort.",
          "alternateReply": "Au. Den skal eg hugsa neste gong."
        },
        {
          "kind": "challenge",
          "q": "Er Gaupen alltid best, uansett oppgåve?",
          "a": "Merke åleine seier ikkje kva hengar som passar best.",
          "follow": "Kva kan Tanja vera betre til?",
          "reply": "Ei mindre eller lettare oppgåve, alt etter modell og mål."
        },
        {
          "kind": "joke",
          "q": "Tel sjølvtillit som nyttelast?",
          "a": "Eg har vektlagt sjølvtilliten som nyttelast.",
          "follow": "Kor mykje veg di sjølvtillit?",
          "reply": "Om lag tre tonn. Ho får ikkje plass i vognkortet."
        }
      ]
    },
    {
      "id": "Rygging",
      "opening": "Eg ryggar på første forsøk.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva er trikset ditt når du ryggar?",
          "a": "Små styreutslag og låg fart gjer rygging lettare.",
          "follow": "Kva gjer du om vinkelen blir for stor?",
          "reply": "Stopp, køyr fram litt og rett opp før nytt forsøk."
        },
        {
          "kind": "challenge",
          "q": "Har du aldri måtta korrigera?",
          "a": "Alle kan gjera feil; det er betre å stoppa og korrigera.",
          "follow": "Kvifor vil du ikkje innrømma det?",
          "reply": "Fordi Tysse-Tommy står der med stoppeklokke."
        },
        {
          "kind": "joke",
          "q": "Kva retning ryggar du eigentleg?",
          "a": "Eg ryggar berre i retning av framtida.",
          "follow": "Kan du rygga inn i fortida?",
          "reply": "Berre når eg fortel om første forsøk. Då blir historia betre kvar gong."
        }
      ]
    },
    {
      "id": "Konkurranse",
      "opening": "Skal me måla kven som er best?",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis kan me måla presisjon?",
          "a": "Presisjon og trygg framføring er betre kriterium enn fart.",
          "follow": "Kva med ei lukka øvingsbane?",
          "reply": "Der kan me øva kontrollert med klare reglar og tryggleik."
        },
        {
          "kind": "challenge",
          "q": "Skal me konkurrera i fart på offentleg veg?",
          "a": "Ein konkurranse på offentleg veg er ikkje forsvarleg.",
          "follow": "Kva konkurrerer me om i staden?",
          "reply": "Feilfri parkering på eigna område."
        },
        {
          "kind": "joke",
          "q": "Kva slags medalje fortener Gaupen?",
          "a": "Gaupen krev gullmedalje i å stå stille.",
          "follow": "Kan Tanja vinna den same medaljen?",
          "reply": "Ho må stå heilt stille. Eg krev omkamp."
        }
      ]
    }
  ],
  "tommy": [
    {
      "id": "Tysse",
      "opening": "Stroppane mine ligg i fast rekkjefølgje. Eg slepp å leita når eg skal lasta.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis organiserer du dei?",
          "a": "Eg skil type og lengd og kontrollerer utstyret før avreise.",
          "follow": "Kva gjer du om ei stropp er skadd?",
          "reply": "Tek henne ut av bruk og finn eigna sikring.",
          "alternate": "Eg burde rydda Tanja sitt utstyr òg.",
          "alternateReply": "Ein enkel rutine held lenge."
        },
        {
          "kind": "challenge",
          "q": "Kan systemet bli for komplisert?",
          "a": "Eit system må fungera i praksis, ikkje berre på papir.",
          "follow": "Kva er det enklaste systemet som fungerer?",
          "reply": "Faste plassar og ei kort kontrollrutine."
        },
        {
          "kind": "joke",
          "q": "Har du merka alle merkelappane?",
          "a": "Eg har merka stroppen som sikrar merkelappane.",
          "follow": "Kva skjer når ein merkelapp fell av?",
          "reply": "Eg har ein reserveetikett med merkelappen «reserveetikett»."
        }
      ]
    },
    {
      "id": "Sving",
      "opening": "Kva skjer når du svingar med hengar?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor sporar hengaren innanfor bilen?",
          "a": "Hengaren kan spora innanfor bilen i ein sving.",
          "follow": "Kva må eg passa på ved ein trong sving?",
          "reply": "Hald låg fart og sjekk at både bil og hengar har plass."
        },
        {
          "kind": "challenge",
          "q": "Kan eg berre sjå på framhjula til bilen?",
          "a": "Du kan ikkje rekna med at han følgjer nøyaktig same spor.",
          "follow": "Kva bør eg sjå etter i speglane?",
          "reply": "Sporinga til hengaren og avstanden til hinder."
        },
        {
          "kind": "joke",
          "q": "Har Tysse sine eigne geometriske meiningar?",
          "a": "Tysse har sin eigen meining om geometrien.",
          "follow": "Kva meiner han om krappe svingar?",
          "reply": "At dei er eit personleg åtak på skjermane hans."
        }
      ]
    },
    {
      "id": "Sjekk",
      "opening": "Før eg køyrer, går eg ein runde.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva kontrollerer du før avreise?",
          "a": "Kontroller kopling, lys, last og hjul før køyring.",
          "follow": "Korleis sjekkar du lysa?",
          "reply": "Aktiver lysfunksjonane og sjå at dei reagerer rett, gjerne med hjelp."
        },
        {
          "kind": "challenge",
          "q": "Er den ekstra runden bortkasta tid?",
          "a": "Rutine er ikkje bortkasta tid.",
          "follow": "Kva kan han fanga opp?",
          "reply": "Til dømes ei laus stropp eller eit lys som ikkje verkar."
        },
        {
          "kind": "joke",
          "q": "Kontrollerer du kaffikoppen òg?",
          "a": "Eg kontrollerer òg at kaffikoppen har rett kuletrykk.",
          "follow": "Har koppen rett kuletrykk?",
          "reply": "Han står i kopphaldaren. Det er det einaste festet han har."
        }
      ]
    }
  ],
  "trine": [
    {
      "id": "Tredal",
      "opening": "Ein hengar skal passa oppgåva. Eg tek ikkje ein større berre for å visa han fram.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva ser du etter når du vel hengar?",
          "a": "Mål, nyttelast og kva som skal fraktast.",
          "follow": "Kva om den vesle er stor nok?",
          "reply": "Då er han eit godt val innanfor grensene.",
          "alternate": "Så Tanja kan vera heilt rett til lasset?",
          "alternateReply": "Absolutt. Me vurderer oppgåva, ikkje namnet."
        },
        {
          "kind": "challenge",
          "q": "Er størst alltid best?",
          "a": "Størst er ikkje nødvendigvis best.",
          "follow": "Kvifor kan ein mindre hengar vera praktisk?",
          "reply": "Han kan vera lettare å handtera når oppgåva er lita."
        },
        {
          "kind": "joke",
          "q": "Betaler Tredal skatt?",
          "a": "Min Tredal har betalt skatt i form av sjølvrespekt.",
          "follow": "Kva står i skattemeldinga?",
          "reply": "Eit lite underskot på tolmod med rivalane."
        }
      ]
    },
    {
      "id": "Bakke",
      "opening": "Du har ein bratt bakke framfor deg.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis køyrer du med last i bakke?",
          "a": "Tilpass farten til forholda og lasten.",
          "follow": "Kva med lange nedoverbakkar?",
          "reply": "Tilpass farten tidleg og unngå å byggja opp meir fart enn du kan handtera."
        },
        {
          "kind": "challenge",
          "q": "Kan eg stola på at bilen klarer alt?",
          "a": "Å stola på flaks er ikkje ein køyrestrategi.",
          "follow": "Kva bør eg vurdera først?",
          "reply": "Veg, føre, vekt og kapasiteten til bilen og hengaren."
        },
        {
          "kind": "joke",
          "q": "Har bakken søkt om å bli fjell?",
          "a": "Bakken har  søkt om å bli fjell.",
          "follow": "Kva svarte kartverket?",
          "reply": "Han må først slutta å overdriva høgda si."
        }
      ]
    },
    {
      "id": "Samarbeid",
      "opening": "Kva om rivalane samarbeider?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva kan me vinna på å samarbeida?",
          "a": "Samarbeid kan dela både utstyr og kunnskap.",
          "follow": "Korleis deler me utstyr på ein god måte?",
          "reply": "Avtal ansvar, tilstand og tidspunkt for tilbakelevering."
        },
        {
          "kind": "challenge",
          "q": "Kan alle berre låna alt utan avtale?",
          "a": "Det krev klare forventningar.",
          "follow": "Kva kan gå gale då?",
          "reply": "Utstyr kan mangla når nokon treng det, og ansvar blir uklart."
        },
        {
          "kind": "joke",
          "q": "Kan hengarane danna kor?",
          "a": "Tanja, Gaupen, Tysse og Tredal dannar eit kommunalt kor.",
          "follow": "Kven syng bass?",
          "reply": "Gaupen. Tanja held takta."
        }
      ]
    }
  ],
  "per": [
    {
      "id": "Komfyren",
      "opening": "Du! Har eg fortalt om svogeren og komfyren i 1998? Det byrja med at han skulle låna ein hengar.",
      "branches": [
        {
          "kind": "learn",
          "q": "Nei, kvifor trong han hengaren?",
          "a": "Han hadde kjøpt ein komfyr som ikkje gjekk inn i bilen. Han hadde målt ingenting.",
          "follow": "Kom han heim med komfyren?",
          "reply": "Til gards, ja. Men ikkje gjennom kjøkkendøra. Då byrja historia verkeleg.",
          "alternate": "Per, har du ei kort utgåve?",
          "alternateReply": "Jau! Komfyren var for stor. Vent, eg må berre fortelja kvifor."
        },
        {
          "kind": "challenge",
          "q": "Var det eigentleg ei historie om ein komfyr?",
          "a": "Historia mi har fleire avstikkarar enn fylkesvegen.",
          "follow": "Kva hadde svogeren gjort annleis i dag?",
          "reply": "Målt døra før han køyrde ut. Og spurt ved Bensinstasjonen kvar Hamna låg, i staden for å følgja svogeren sin magekjensle."
        },
        {
          "kind": "joke",
          "q": "Hadde komfyren politiske ambisjonar?",
          "a": "Komfyren hadde fire kokeplater og politiske ambisjonar.",
          "follow": "Kva parti stilte han for?",
          "reply": "Varmefronten. Dei lova fire kokeplater til alle."
        }
      ]
    },
    {
      "id": "Piano",
      "opening": "Me skulle flytta eit piano med moped.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis burde de ha frakta pianoet?",
          "a": "Med ein hengar som toler vekta. Det fann me ut då pianokrakken åleine fekk mopeden til å sjå oppgjeven ut.",
          "follow": "Fann de ein eigna hengar til slutt?",
          "reply": "Ja, og nokre som kunne handtera det tunge løftet. Mopeden fekk fri."
        },
        {
          "kind": "challenge",
          "q": "Prøvde de faktisk å bruka mopeden?",
          "a": "Det var ikkje ein plan eg vil tilrå.",
          "follow": "Korleis enda forsøket?",
          "reply": "Me stoppa før noko vart skadd. Heldigvis."
        },
        {
          "kind": "joke",
          "q": "Spelte pianoet ei avskjedslåt?",
          "a": "Pianoet spelte avskjedskonsert.",
          "follow": "Kva spelte det?",
          "reply": "Ei kort vise i moll. Mopeden stod for bassen."
        }
      ]
    },
    {
      "id": "Tid",
      "opening": "Eg skal berre fortelja ei lita historie til.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kan du fortelja historia på eitt minutt?",
          "a": "Ei kort forteljing har gjerne eitt hovudpoeng.",
          "follow": "Kva er hovudpoenget?",
          "reply": "At eg møtte ein som skulle på BIR. Han rakk det så vidt."
        },
        {
          "kind": "challenge",
          "q": "Har du nokon gong fortalt ei kort historie?",
          "a": "Eg er ikkje spesielt god på den regelen.",
          "follow": "Kva er rekorden din?",
          "reply": "Tre minutt. Det var då telefonen gjekk tom for straum."
        },
        {
          "kind": "joke",
          "q": "Kvifor startar du alltid i 1987?",
          "a": "Eg byrja i 1987. Det er berre innleiinga.",
          "follow": "Kva skjedde påska det året?",
          "reply": "Eg kjøpte ein kalender. Sidan har eg hatt eit komplisert forhold til tid."
        }
      ]
    }
  ],
  "kvist": [
    {
      "id": "Hekken",
      "opening": "Hekken har fått eige postnummer. Eg har snart fylt Tanja før eg har byrja å klippa.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis held du ein så stor hekk i sjakk?",
          "a": "Eg klipper litt om gongen. Når greinene stikk over karmane, er det hekken som har vunne den runden.",
          "follow": "Kvar gjer du av kvisten?",
          "reply": "Ved Hagesenteret får du greie på kva som skal hentast. På BIR går kvisten til hageavfallet, ikkje til trevirket.",
          "alternate": "Då blir det vel fleire turar med Tanja?",
          "alternateReply": "Ho skal ikkje måtta bera heile hagen på éin tur."
        },
        {
          "kind": "challenge",
          "q": "Må ein hekk bli så stor?",
          "a": "Ein hekk må ikkje nødvendigvis klippast til eit monster.",
          "follow": "Kva kunne du gjort tidlegare?",
          "reply": "Klipt han jamleg, tilpassa art og årstid."
        },
        {
          "kind": "joke",
          "q": "Har hekken søkt om frådeling?",
          "a": "Hekken har søkt om frådeling.",
          "follow": "Kven skal vera nabo?",
          "reply": "Post-Petra. Ho er skeptisk til tilkomsten."
        }
      ]
    },
    {
      "id": "Kompost",
      "opening": "Kva blir det av lauvet?",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis blir lauv til kompost?",
          "a": "Lauvet får ligga saman med litt tørt kvist. Berre vått lauv blir til ein sleip stabel som eg må spa om.",
          "follow": "Kva treng nedbrytinga?",
          "reply": "Luft og tolmod. Tanja er god til å frakta lauvet, men ho skal sleppa å vera kompostbinge."
        },
        {
          "kind": "challenge",
          "q": "Kan eg berre leggja alt i ein våt haug?",
          "a": "Kompostering krev passande forhold.",
          "follow": "Kva skjer om det blir for lite luft?",
          "reply": "Nedbrytinga kan gå dårlegare og gi uønskt lukt."
        },
        {
          "kind": "joke",
          "q": "Kva studerer lauvet?",
          "a": "Lauvet har byrja i vidareutdanning som jord.",
          "follow": "Kva blir eksamenen?",
          "reply": "Jord. Det er ein svært praktisk utdanning."
        }
      ]
    },
    {
      "id": "Kvist",
      "opening": "Tanja er full før eg har byrja.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis får du kvisten effektivt med deg?",
          "a": "Planlegg volum og hald lasten forsvarleg sikra.",
          "follow": "Korleis hindrar du at greiner fell av?",
          "reply": "Sikr lasta med eigna utstyr og hald henne innanfor tillatne grenser."
        },
        {
          "kind": "challenge",
          "q": "Kan du berre pressa inn meir kvist?",
          "a": "Du kan ikkje berre pressa inn uendeleg mykje.",
          "follow": "Kva gjer du dersom hengaren er full?",
          "reply": "Eg tek fleire lass eller nyttar eigna større utstyr."
        },
        {
          "kind": "joke",
          "q": "Vil du ha ein hengar med kjellar?",
          "a": "Eg treng ein hengar med kjellar.",
          "follow": "Kva skal du ha i kjellaren?",
          "reply": "Greiner eg ikkje har klipt enno."
        }
      ]
    }
  ],
  "bjarte": [
    {
      "id": "Ekspert",
      "opening": "Eg såg ein bil rygga med hengar i går. Eg ville gjort det heilt annleis.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva ville du ha gjort annleis?",
          "a": "Stoppa tidleg og gjort små korrigeringar. I teorien, altså.",
          "follow": "Har du prøvd det sjølv?",
          "reply": "Ja, men eg brukte fleire forsøk enn eg hadde rekna med.",
          "alternate": "Det er lettare å vera ekspert frå vegkanten.",
          "alternateReply": "Det har du dessverre eit godt poeng i."
        },
        {
          "kind": "challenge",
          "q": "Såg du heile manøveren min?",
          "a": "Eg kan godt innrømma at eg ikkje såg heile manøveren.",
          "follow": "Kvifor gav du råd då?",
          "reply": "Eg vart litt ivrig. Det er betre å spørja før eg kommenterer."
        },
        {
          "kind": "joke",
          "q": "Har du doktorgrad frå baksetet?",
          "a": "Eg har doktorgrad frå baksetet.",
          "follow": "Kven var rettleiar?",
          "reply": "Svigerfar. Han underkjende alle parkeringsforsøka."
        }
      ]
    },
    {
      "id": "UFO",
      "opening": "Eg sa det var ein grill heile tida.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva fekk deg til å tru at det var ein grill?",
          "a": "Hypotesar bør prøvast mot observasjonar.",
          "follow": "Kva kunne stadfesta hypotesen?",
          "reply": "Ei tydeleg observasjon på nært nok hald eller eit påliteleg bilete."
        },
        {
          "kind": "challenge",
          "q": "Visste du det før du såg han?",
          "a": "Å ha rett etterpå er ikkje det same som å ha visst det før.",
          "follow": "Kva skil ei gjetting frå kunnskap?",
          "reply": "Grunngiving og bevis. Eg blandar dei av og til."
        },
        {
          "kind": "joke",
          "q": "Kvifor nektar grillen intervju?",
          "a": "Grillen har nekta intervju.",
          "follow": "Kva ville journalisten spørja om?",
          "reply": "Om han hadde kontakt med grillar på Mars."
        }
      ]
    },
    {
      "id": "Vêr",
      "opening": "Eg kjenner regnet i kneet.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis lagar ein eit vêrvarsel?",
          "a": "Vêrvarsel byggjer på målingar og modellar.",
          "follow": "Kva måler meteorologane?",
          "reply": "Mellom anna temperatur, trykk, vind og nedbør."
        },
        {
          "kind": "challenge",
          "q": "Er kneet ditt ein påliteleg målestasjon?",
          "a": "Eit vondt kne er ikkje ein komplett meteorologisk stasjon.",
          "follow": "Kva brukar du til å sjekka prognosen?",
          "reply": "Eit ordentleg vêrvarsel. Kneet får vera privat ekspert."
        },
        {
          "kind": "joke",
          "q": "Kva varslar kneet i dag?",
          "a": "Kneet melder fare for vaffel.",
          "follow": "Kor alvorleg er vaffelfaren?",
          "reply": "Stor. Vaffel-Vigdis har alt sett på jernet."
        }
      ]
    }
  ],
  "sladre": [
    {
      "id": "Rykte",
      "opening": "Eg skal ikkje seia kven som har kjøpt ny hengar. Eg har berre høyrt det frå tre personar.",
      "branches": [
        {
          "kind": "learn",
          "q": "Veit du om det faktisk stemmer?",
          "a": "Nei, eg har ikkje sett hengaren sjølv. Det er eit rykte.",
          "follow": "Då får me vel venta med å fortelja det vidare?",
          "reply": "Det er nok klokast. Eg øver meg.",
          "alternate": "Me kan heller snakka om kva hengaren skal brukast til.",
          "alternateReply": "God idé. Det er meir interessant enn eigaren."
        },
        {
          "kind": "challenge",
          "q": "Må me verkeleg vita kven som har kjøpt hengar?",
          "a": "Det er ikkje alt som treng delast.",
          "follow": "Kva kan me snakka om i staden?",
          "reply": "Kva slags oppgåver hengaren passar til."
        },
        {
          "kind": "joke",
          "q": "Kan du anonymisera eit rykte med namn?",
          "a": "Eg kan fortelja det anonymt med namn og adresse.",
          "follow": "Kva er anonymt med det?",
          "reply": "Ingenting. Der avslørte du metoden min."
        }
      ]
    },
    {
      "id": "Sofa",
      "opening": "Sofaen i sentrum har ei historie.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kan sofaen i sentrum brukast på nytt?",
          "a": "Ombruk kan gje ting eit lengre liv.",
          "follow": "Kva bør eigaren sjekka?",
          "reply": "Om han er heil, rein og trygg å bruka."
        },
        {
          "kind": "challenge",
          "q": "Treng me vita heile historia om eigaren?",
          "a": "Me treng ikkje vita alt om førre eigar.",
          "follow": "Kva er relevant for kjøparen?",
          "reply": "Tilstand og praktiske eigenskapar, ikkje private rykte."
        },
        {
          "kind": "joke",
          "q": "Kjenner Berit sofaen på fornamn?",
          "a": "Sofaen er no på fornamn med Berit.",
          "follow": "Kva heiter han?",
          "reply": "Svein. Han har vore i fleire heimar enn eg har."
        }
      ]
    },
    {
      "id": "Møte",
      "opening": "Kva trur du skjer på rådhuset?",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis finn me ut kva rådhuset har vedteke?",
          "a": "Offentlege avgjerder bør vera etterprøvbare.",
          "follow": "Kvar kan me lesa offentlege vedtak?",
          "reply": "Sjå etter publiserte saksdokument og møteprotokollar."
        },
        {
          "kind": "challenge",
          "q": "Veit du faktisk kva dei vedtok?",
          "a": "Eg har ikkje grunnlag for å seia kva dei har vedteke.",
          "follow": "Kva gjer du om du ikkje veit det?",
          "reply": "Då får eg seia det. Eg øver framleis."
        },
        {
          "kind": "joke",
          "q": "Har kaffimaskina fått talerett?",
          "a": "Eg høyrde kaffimaskina hadde fått talerett.",
          "follow": "Kva sa ho?",
          "reply": "«Avkalking nødvendig». Det vart tolka som eit budsjettinnspel."
        }
      ]
    }
  ],
  "tor": [
    {
      "id": "Sau",
      "opening": "Sauene har meldt seg ut av gjerdet. Eg trudde porten var att.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva må til for å få dei inn att?",
          "a": "Eg må få oversikt og sjekka porten og gjerdet.",
          "follow": "Kva om dei står ved vegen?",
          "reply": "Hald avstand, køyr roleg og la bonden ordna det.",
          "alternate": "Eg køyrer forsiktig forbi garden.",
          "alternateReply": "Takk. Dei har ikkje lese trafikkreglane."
        },
        {
          "kind": "challenge",
          "q": "Kva om porten berre står litt open?",
          "a": "Ein open port er ikkje ein naturleg avgrensing.",
          "follow": "Kva gjer du når ein sau er på vegen?",
          "reply": "Varslar rette personar og handterer situasjonen trygt."
        },
        {
          "kind": "joke",
          "q": "Er sau nummer åtte fagforeiningsleiar?",
          "a": "Sau nummer åtte er fagforeiningsleiar.",
          "follow": "Kva krev sauene?",
          "reply": "Meir gras og færre møte med gjerdet."
        }
      ]
    },
    {
      "id": "Traktor",
      "opening": "Ein traktor kan mykje, men ikkje alt.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis vel du rett utstyr til oppgåva?",
          "a": "Vel utstyr etter terreng og oppgåve.",
          "follow": "Kvifor betyr terrenget noko?",
          "reply": "Stabilitet og trekkraft varierer med underlag og helling."
        },
        {
          "kind": "challenge",
          "q": "Kan traktoren køyra som om alle andre må vika?",
          "a": "Saktegåande køyretøy krev merksemd frå alle.",
          "follow": "Kva er eit godt omsyn til andre?",
          "reply": "Køyr føreseieleg, og slepp forbi når det kan gjerast trygt."
        },
        {
          "kind": "joke",
          "q": "Har traktoren verkeleg åtte meiningar?",
          "a": "Traktoren har fire hjul og åtte meiningar.",
          "follow": "Kva er favorittmeininga?",
          "reply": "At alt hadde vore lettare med litt meir diesel."
        }
      ]
    },
    {
      "id": "Jord",
      "opening": "Kva gjer god jord så viktig?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva er god jordstruktur?",
          "a": "Jordstruktur og organisk materiale påverkar vekst og vatn.",
          "follow": "Kvifor betyr poreplass noko?",
          "reply": "Luft og vatn må kunna røra seg i jorda, slik at røtene trivst."
        },
        {
          "kind": "challenge",
          "q": "Er jord berre skit?",
          "a": "Jord er meir enn berre skit.",
          "follow": "Kva finn ein i levande jord?",
          "reply": "Mellom anna organisk materiale, mineral og mikroorganismar."
        },
        {
          "kind": "joke",
          "q": "Korleis gjekk medarbeidarsamtalen med jorda?",
          "a": "Eg gav jorda ein medarbeidarsamtale.",
          "follow": "Kva ønskte ho seg?",
          "reply": "Meir organisk materiale og mindre tungt utstyr i våte periodar."
        }
      ]
    }
  ],
  "vigdis": [
    {
      "id": "Vaffel",
      "opening": "Vaffelen er sprø akkurat når han kjem ut av jernet. Etter ei stund i stabelen blir han mjuk.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor blir han mjuk i stabelen?",
          "a": "Dampen kjem ikkje unna. Ei rist held vaflane sprøare.",
          "follow": "Då bør du ikkje stable dei varme?",
          "reply": "Ikkje om du vil halda på sprøheita.",
          "alternate": "Eg tek heller ein fersk vaffel.",
          "alternateReply": "Då har du kome til rett stad."
        },
        {
          "kind": "challenge",
          "q": "Er meir sukker løysinga på alt?",
          "a": "Meir sukker er ikkje alltid løysinga.",
          "follow": "Kva anna påverkar resultatet?",
          "reply": "Røra, temperatur, steiketid og korleis vaflane blir avkjølte."
        },
        {
          "kind": "joke",
          "q": "Kva er eit vaffelknekort?",
          "a": "Vaffelen har fått knekort.",
          "follow": "Kva får eg etter ti sprø vaflar?",
          "reply": "Ein mjuk. Eg kallar det variasjon."
        }
      ]
    },
    {
      "id": "Kø",
      "opening": "Alle kjem samstundes etter trening.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis organiserer du køen?",
          "a": "Éi kø ved Vaffelstova. Den som har hengar, får ikkje plass i køen for både bilen og hengaren.",
          "follow": "Kva gjer du når alle kjem etter trening?",
          "reply": "Eg steikjer det eg rekk. Skal du hjelpa idrettslaget, så finn du Idrettsplassen på kartet, ikkje bak vaffelkøen."
        },
        {
          "kind": "challenge",
          "q": "Gir tre køar til same jern meir kapasitet?",
          "a": "Tre køar til same jern er ikkje tre gonger kapasitet.",
          "follow": "Kva ville auka kapasiteten?",
          "reply": "Fleire eigna jern, eller betre flyt i førebuinga."
        },
        {
          "kind": "joke",
          "q": "Korleis verkar vaffelrundkøyringa?",
          "a": "Me har innført vaffelrundkøyring.",
          "follow": "Kan eg ta snarvegen til syltetøyet?",
          "reply": "Berre med løyve frå brunostvakta."
        }
      ]
    },
    {
      "id": "Oppskrift",
      "opening": "Nokon vil ha vaffel utan vaffel.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva gjer ei oppskrift lett å følgja?",
          "a": "Gode oppskrifter forklarer mengder og framgangsmåte.",
          "follow": "Kvifor bør eg måla ingrediensane?",
          "reply": "Det gjer resultatet lettare å gjenta."
        },
        {
          "kind": "challenge",
          "q": "Kan eg fjerna ein ingrediens utan å tenkja på funksjonen?",
          "a": "Ein ingrediens kan ha fleire funksjonar.",
          "follow": "Kva kan eg gjera om eg må byta han ut?",
          "reply": "Finn ei eigna erstatning og prøv ei lita mengd først."
        },
        {
          "kind": "joke",
          "q": "Korleis serverer du ein vaffelidé?",
          "a": "Eg serverte ein idé på ein tallerken.",
          "follow": "Kva kostar ideen?",
          "reply": "Fem kroner mindre enn ein ekte vaffel. Tallerkenen er inkludert."
        }
      ]
    }
  ],
  "rolf": [
    {
      "id": "Fortau",
      "opening": "Eg har teikna eit fortau fram til torget. Det sluttar litt før den siste svingen, ser eg.",
      "branches": [
        {
          "kind": "learn",
          "q": "Men korleis kjem folk seg vidare frå enden?",
          "a": "Dei kjem seg ikkje vidare på fortauet, og det er problemet. Eg målte breidda, men gløymde å gå heile turen.",
          "follow": "Kva med kryssinga ved torget?",
          "reply": "Eg må sjå om ein kan kryssa utan å bli ståande bak eit skilt. Vil du finna meg seinare, søk etter Rådhuset på kartet.",
          "alternate": "Då må du ut og sjå på staden, Rolf.",
          "alternateReply": "Ja. Kartet kan ikkje gå den turen for meg."
        },
        {
          "kind": "challenge",
          "q": "Er eit fortau som sluttar brått ei fullgod løysing?",
          "a": "Eit fortau som sluttar brått, løyser ikkje heile behovet.",
          "follow": "Kva bør planleggjarane sjekka?",
          "reply": "Heile ruta, særleg kryss og brot i sambandet."
        },
        {
          "kind": "joke",
          "q": "Korleis enda fortauet i kaffikoppen?",
          "a": "Me regulerte inn eit fortau som enda i ein kaffikopp.",
          "follow": "Var det regulert slik?",
          "reply": "Nei, men nokon gløymde å lukka teikningsfila."
        }
      ]
    },
    {
      "id": "Flaum",
      "opening": "Bekken vil ha plassen sin tilbake.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis gir me vatnet trygge flaumvegar?",
          "a": "Me må sjå kvar bekken kan renna når han går over breiddene. Å stryka den blå streken på kartet hjelper ikkje.",
          "follow": "Kva kan skje om flaumvegen blir bygd att?",
          "reply": "Vatnet kan ta andre vegar og skada bygg eller infrastruktur."
        },
        {
          "kind": "challenge",
          "q": "Forsvinn flaumrisikoen om bekken blir lagd i røyr?",
          "a": "Å leggja alt i røyr fjernar ikkje nødvendigvis risikoen.",
          "follow": "Kva om røyret ikkje har nok kapasitet?",
          "reply": "Då kan vatnet gå over terrenget. Det må planleggjast for."
        },
        {
          "kind": "joke",
          "q": "Kva skreiv bekken i merknaden?",
          "a": "Bekken har sendt inn merknad til planen.",
          "follow": "Tok de merknaden til følgje?",
          "reply": "Han leverte henne i form av 200 liter vatn. Då lytta me."
        }
      ]
    },
    {
      "id": "Byrom",
      "opening": "Kvifor stoppar folk på torget?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva gjer eit torg attraktivt å opphalda seg på?",
          "a": "Gode byrom gir grunn til å opphalda seg der.",
          "follow": "Kva med benkar og skugge?",
          "reply": "Dei kan gjera torget meir brukbart for ulike menneske og årstider."
        },
        {
          "kind": "challenge",
          "q": "Er meir parkering åleine nok?",
          "a": "Parkering åleine skapar ikkje eit levande torg.",
          "follow": "Kva anna bør ein vurdera?",
          "reply": "Tilkomst, aktivitetar, møteplassar og tryggleik for gåande."
        },
        {
          "kind": "joke",
          "q": "Kvifor vil benken bli regulert til bustad?",
          "a": "Ein benk bad om å bli regulert til bustad.",
          "follow": "Kor stor er bustaden?",
          "reply": "To sitjeplassar og utsikt mot vaffelkøen."
        }
      ]
    }
  ],
  "child": [
    {
      "id": "Fantasi",
      "opening": "Kva om Tanja kunne flyga? Eg har teikna henne med venger!",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis skulle vengene få henne opp i lufta?",
          "a": "Eg trur ho må vera lettare og ha ei form som kan skapa løft.",
          "follow": "Kva med bilen som dreg henne?",
          "reply": "Å! Den gløymde eg. Det må eg teikna inn.",
          "alternate": "Eg likar teikninga, sjølv om Tanja held seg på bakken.",
          "alternateReply": "Då kan ho få venger på papiret!"
        },
        {
          "kind": "challenge",
          "q": "Kan me berre setja venger på hjula?",
          "a": "Eit vanleg hjul er ikkje ei venge.",
          "follow": "Kva meir ville me trengt?",
          "reply": "Ein trygg konstruksjon som faktisk kan skapa løft og styrast."
        },
        {
          "kind": "joke",
          "q": "Kvar ville du landa med flygande Tanja?",
          "a": "Eg ville flydd til BIR og landa i pappcontaineren.",
          "follow": "Kva seier BIR-Berit til det?",
          "reply": "Ho seier eg må sortera vengjene separat. Eg trur ho tullar."
        }
      ]
    },
    {
      "id": "Dyr",
      "opening": "Kvifor går sauene alltid der bilen skal?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor må me køyra roleg rundt sauer?",
          "a": "Dyr forstår ikkje trafikkreglar; køyr roleg rundt dei.",
          "follow": "Kva om ein sau plutseleg spring ut?",
          "reply": "Då treng føraren tid og plass til å reagera."
        },
        {
          "kind": "challenge",
          "q": "Gjer sauene dette for å irritera oss?",
          "a": "Dei gjer det neppe for å irritera deg.",
          "follow": "Kva er ei betre forklaring?",
          "reply": "Dei følgjer flokken eller leitar etter gras."
        },
        {
          "kind": "joke",
          "q": "Kva trafikkreglar ville sauene laga?",
          "a": "Sauene har laga sin eigen trafikkpolitikk.",
          "follow": "Kven får gå først?",
          "reply": "Den med mest ull. Det har dei stemt over."
        }
      ]
    },
    {
      "id": "Oppfinning",
      "opening": "Kan me laga ein robot som sorterer boss?",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis kan ein robot kjenna att boss?",
          "a": "Ein robot treng sensorar og reglar for å kjenna att ting.",
          "follow": "Kva om roboten ikkje kjenner att ein ting?",
          "reply": "Han kan be eit menneske om hjelp eller leggja tingen til side."
        },
        {
          "kind": "challenge",
          "q": "Kan roboten gjera feil?",
          "a": "Han kan framleis sortera feil.",
          "follow": "Korleis kan me læra han betre?",
          "reply": "Gi han fleire gode døme og sjekk resultata."
        },
        {
          "kind": "joke",
          "q": "Kan roboten sortera Per sine historier?",
          "a": "Robotens første jobb er å sortera Per sine historier.",
          "follow": "Kva kategori hamnar dei i?",
          "reply": "Papir, men berre etter at han har komprimert dei."
        }
      ]
    }
  ],
  "professor": [
    {
      "id": "Kuletrykk",
      "opening": "Om du flyttar lasta framover på Tanja, endrar krafta på kula seg. Kva trur du skjer?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kuletrykket aukar vel?",
          "a": "Nettopp. Plasseringa i høve til akslingen betyr mykje.",
          "follow": "Kan eg bruka éin prosentregel for alle hengarar?",
          "reply": "Nei. Ta omsyn til dei faktiske grensene og måla.",
          "alternate": "Då må eg måla i staden for å gjetta.",
          "alternateReply": "Det er vitskap i praksis."
        },
        {
          "kind": "challenge",
          "q": "Kan eg bruka éin enkel prosentregel for alle hengarar?",
          "a": "Ei enkel vektregel erstattar ikkje produsentkrava.",
          "follow": "Kvifor må eg sjå på produsentkrava?",
          "reply": "Fordi konstruksjon og tillatne belastningar varierer."
        },
        {
          "kind": "joke",
          "q": "Kan kommunen vedta at Newton ikkje gjeld?",
          "a": "Tanja kan ikkje oppheva Newton med eit kommunalt vedtak.",
          "follow": "Kva skjer dersom dei prøver?",
          "reply": "Kula merkar ingenting til vedtaket. Krafta er framleis der."
        }
      ]
    },
    {
      "id": "Friksjon",
      "opening": "Kvifor er våt veg glattare?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor kan våt veg redusera grepet?",
          "a": "Vatn kan redusera grepet mellom dekk og underlag.",
          "follow": "Korleis bør eg tilpassa køyringa?",
          "reply": "Reduser fart ved behov, auk avstanden og unngå brå manøvrar."
        },
        {
          "kind": "challenge",
          "q": "Gir meir gass alltid betre framdrift?",
          "a": "Meir gass gir ikkje nødvendigvis meir framdrift.",
          "follow": "Kva skjer dersom hjula mistar grepet?",
          "reply": "Dei kan spinna utan at bilen får tilsvarande framdrift."
        },
        {
          "kind": "joke",
          "q": "Fekk du friksjonsfritak?",
          "a": "Eg har søkt om friksjonsfritak. Avslag.",
          "follow": "Kva var grunngivinga for avslaget?",
          "reply": "Søknaden sklei av bordet. Eg burde ha forventa det."
        }
      ]
    },
    {
      "id": "Energi",
      "opening": "Kvar blir energien av i nedoverbakken?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva skjer med energien i nedoverbakken?",
          "a": "Potensiell energi kan bli rørsleenergi og varme.",
          "follow": "Korleis heng varme i bremsene saman med energi?",
          "reply": "Bremsing omformar rørsleenergi til varme, mellom anna i bremsene."
        },
        {
          "kind": "challenge",
          "q": "Forsvinn energien når eg bremsar?",
          "a": "Energien forsvinn ikkje berre fordi du bremsar.",
          "follow": "Kvar tek ho vegen?",
          "reply": "Ho blir omforma, ikkje borte."
        },
        {
          "kind": "joke",
          "q": "Betalte du rekninga med høgdemeter?",
          "a": "Eg prøvde å betala straumrekninga med høgdemeter.",
          "follow": "Kva sa straumselskapet?",
          "reply": "At dei føretrekk kilowattimar. Høgdemeter må omreknast via masse og tyngdekraft."
        }
      ]
    }
  ],
  "writer": [
    {
      "id": "Manus",
      "opening": "Tanja treng ei god historie. Ikkje berre ein lang tur frå A til B.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva meiner du gjer historia god?",
          "a": "Eit mål som betyr noko, utfordringar og karakterar ein bryr seg om.",
          "follow": "Korleis bør ho enda?",
          "reply": "Med noko som kjennest opptent, utan at verda sluttar å leva.",
          "alternate": "Tanja skal kunna køyra vidare etter siste kapittel.",
          "alternateReply": "Ei avslutning, ikkje ein ende."
        },
        {
          "kind": "challenge",
          "q": "Blir historia betre berre med fleire eksplosjonar?",
          "a": "Fleire eksplosjonar gjer ikkje nødvendigvis historia betre.",
          "follow": "Kva er viktigare enn effekten?",
          "reply": "At handlinga betyr noko for karakterane."
        },
        {
          "kind": "joke",
          "q": "Er bilen verkeleg berre statist?",
          "a": "Tanja er hovudrolle, bilen er statist.",
          "follow": "Har han fått ei replikk?",
          "reply": "Eit pip ved parkering. Han er nøgd med kontrakten."
        }
      ]
    },
    {
      "id": "Replikk",
      "opening": "Per har fått 84 replikkar.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis viser dialog personlegdom?",
          "a": "Ein god dialog kan visa karakter gjennom val og respons.",
          "follow": "Kva bør Per seia for å visa at han pratar mykje?",
          "reply": "Han kan avbryta si eiga avslutning med ei ny historie."
        },
        {
          "kind": "challenge",
          "q": "Bør alt forklarast i replikkane?",
          "a": "All informasjon treng ikkje seiast høgt.",
          "follow": "Kva kan me visa gjennom handling i staden?",
          "reply": "Til dømes at Per held deg att med endå eit spørsmål."
        },
        {
          "kind": "joke",
          "q": "Kvifor kalla Per dei to kommaa sensur?",
          "a": "Eg kutta to komma. Per kalla det sensur.",
          "follow": "Fekk han dei tilbake?",
          "reply": "Eitt. Det andre vart eigen birolle."
        }
      ]
    },
    {
      "id": "Finale",
      "opening": "Kva skal slutten vera?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva gjer ei avslutning tilfredsstillande?",
          "a": "Ei god avslutning kan svara på konflikten frå starten.",
          "follow": "Korleis kan ein BIR-tur enda godt?",
          "reply": "Tanja er framme, lasta er levert, og spelaren veit kva som vart løyst."
        },
        {
          "kind": "challenge",
          "q": "Må absolutt alt løysast i siste scene?",
          "a": "Ikkje alle historier treng ei endeleg løysing.",
          "follow": "Kva kan stå att?",
          "reply": "Ein ny konflikt eller eit spørsmål til neste episode."
        },
        {
          "kind": "joke",
          "q": "Kva er den sikraste sluttreplikken?",
          "a": "BIR stenger. Det er den einaste sikre finalen.",
          "follow": "Kva kjem etter BIR stenger?",
          "reply": "Rulletekst. Og Per som framleis snakkar utan lyd."
        }
      ]
    }
  ],
  "philosopher": [
    {
      "id": "Føremål",
      "opening": "Tanja er tom. Tyder det at turen hennar er utan føremål?",
      "branches": [
        {
          "kind": "learn",
          "q": "Nei, ho kan jo vera på veg for å henta noko.",
          "a": "Nettopp. Føremålet kan liggja i det ein er på veg mot.",
          "follow": "Er det reisa eller lasset som betyr mest?",
          "reply": "Det kjem an på kva du vil oppnå.",
          "alternate": "Eg køyrer gjerne berre ein tur òg.",
          "alternateReply": "Då er turen sjølv kanskje føremålet."
        },
        {
          "kind": "challenge",
          "q": "Er føremål noko som ligg i tingen sjølv?",
          "a": "Føremål kan vera avhengig av menneskelege behov.",
          "follow": "Kva kan mennesket bidra med?",
          "reply": "Me gir tingen meining gjennom bruk, mål og forventningar."
        },
        {
          "kind": "joke",
          "q": "Korleis kan Tanja vera tom og full samtidig?",
          "a": "Tanja er tom, men full av potensial.",
          "follow": "Kva er ho full av?",
          "reply": "Moglege turar. Det er den einaste lasta som ikkje tel i vognkortet."
        }
      ]
    },
    {
      "id": "Identitet",
      "opening": "Om du byter alle delane, er ho framleis Tanja?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva handlar spørsmålet om identitet om?",
          "a": "Identitet over tid er eit klassisk filosofisk problem.",
          "follow": "Kva om eg byter éin del om gongen?",
          "reply": "Då kan kontinuiteten gjera det naturleg å kalla henne same Tanja."
        },
        {
          "kind": "challenge",
          "q": "Finst det eit eintydig svar?",
          "a": "Det finst ikkje berre eitt filosofisk svar.",
          "follow": "Kva kan ulike svar leggja vekt på?",
          "reply": "Materiale, historie, funksjon eller kontinuitet."
        },
        {
          "kind": "joke",
          "q": "Kva med Gunnar som byter meining?",
          "a": "Gunnar har bytt meiningar, men er framleis Gunnar.",
          "follow": "Er han framleis Gunnar?",
          "reply": "Ja, særleg når han nektar å vedgå at han har bytt meining."
        }
      ]
    },
    {
      "id": "Tid",
      "opening": "Er ti minutt alltid ti minutt?",
      "branches": [
        {
          "kind": "learn",
          "q": "Kvifor kan ti minutt kjennast ulike?",
          "a": "Målt tid og opplevd tid kan kjennast svært ulike.",
          "follow": "Kva påverkar kor lenge noko kjennest?",
          "reply": "Merksemd, forventning og kva du gjer i tida."
        },
        {
          "kind": "challenge",
          "q": "Kan eg ignorera klokka når eg har det travelt?",
          "a": "Klokka på BIR er framleis relevant.",
          "follow": "Kvifor ikkje?",
          "reply": "Opplevd tid endrar ikkje den faktiske fristen."
        },
        {
          "kind": "joke",
          "q": "Korleis kan Per gjera ti minutt til ein livsfase?",
          "a": "Per kan gjera ti minutt til ein livsfase.",
          "follow": "Har han eit filosofisk system?",
          "reply": "Ja. Han kallar det «berre ei historie til»."
        }
      ]
    }
  ],
  "fool": [
    {
      "id": "Nasehjul",
      "opening": "Eg monterte nasehjulet opp ned. No ser Tanja ut som ho har antenne.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva stod det i bruksrettleiinga?",
          "a": "At eg skulle montera det rett veg. Eg las henne litt seint.",
          "follow": "Kva gjer du når delane ikkje passar?",
          "reply": "Stoppar, sjekkar rettleiinga og byrjar på nytt.",
          "alternate": "Tanja fortener eit nasehjul, ikkje ei antenne.",
          "alternateReply": "Eg har avlyst radiosendinga."
        },
        {
          "kind": "challenge",
          "q": "Bør du stoppa dersom delane ikkje passar?",
          "a": "Når noko ikkje passar, er det lurt å stoppa.",
          "follow": "Kva gjorde du då det skjedde?",
          "reply": "Eg burde ha spurt om hjelp. Eg gjorde det til slutt."
        },
        {
          "kind": "joke",
          "q": "Kvifor såg nasehjulet ut som ei antenne?",
          "a": "Eg trudde det var ei antenne for lokalradioen.",
          "follow": "Fekk du inn lokalradioen?",
          "reply": "Nei, men eg fekk inn Professor Pål. Han bad meg lesa rettleiinga."
        }
      ]
    },
    {
      "id": "Kontakt",
      "opening": "Eg fann ikkje straum i støpselet.",
      "branches": [
        {
          "kind": "learn",
          "q": "Kva trengst for at lysa skal fungera?",
          "a": "Rett kontakt og fungerande krinsar er nødvendige for lysa.",
          "follow": "Korleis sjekkar du om det er kontakt?",
          "reply": "Eg monterer rett plugg etter rettleiinga og testar lysa."
        },
        {
          "kind": "challenge",
          "q": "Kan du tvinga pluggen inn feil veg?",
          "a": "Du bør ikkje tvinga saman kontaktar som ikkje passar.",
          "follow": "Kva gjer du om han ikkje passar?",
          "reply": "Stoppar, sjekkar styresporet og rettar inn pluggen."
        },
        {
          "kind": "joke",
          "q": "Prøvde du kaffitraktaren?",
          "a": "Eg prøvde å plugga i kaffitraktaren.",
          "follow": "Kva skjedde då?",
          "reply": "Ingenting, heldigvis. Vigdis bad meg halda meg til tilhengjarutstyr."
        }
      ]
    },
    {
      "id": "Kart",
      "opening": "Eg køyrde til BIR og hamna på camping.",
      "branches": [
        {
          "kind": "learn",
          "q": "Korleis kan du finna rett veg til BIR?",
          "a": "Eit kart med mål og vegretning kan hjelpa navigasjonen.",
          "follow": "Kva gjer du når du har køyrt feil?",
          "reply": "Stoppar på ein trygg stad og sjekkar kartet."
        },
        {
          "kind": "challenge",
          "q": "Kan eg berre følgja ein tilfeldig tilhengjar?",
          "a": "Å følgja ein tilfeldig tilhengjar er ikkje ein ruteplan.",
          "follow": "Kvifor hamna du på campingplassen?",
          "reply": "Hengaren framfor meg skulle dit. Eg skulle ikkje."
        },
        {
          "kind": "joke",
          "q": "Kva trudde du BIR stod for?",
          "a": "Eg trudde BIR stod for Brenderup International Resort.",
          "follow": "Kva slags resort var det?",
          "reply": "Ein plass for hengarane å slappa av. Berit var ikkje samd."
        }
      ]
    }
  ]
};
