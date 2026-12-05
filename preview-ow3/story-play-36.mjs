import {benzenStudy} from './tanja-spa-312.mjs';
// Narrative checkpoint challenges. Real driving and reversing remain in the world engine.
export const scenes=Object.fromEntries([
 [
  "berit",
  {
   "step": 0,
   "intro": "Berit: Det første du må læra er at boss ikkje er ein avfallstype.",
   "title": "BIR-kontrollen",
   "outro": "Berit: No kan du sortera utan å ringja meg kvar gong.",
   "rounds": [
    {
     "prompt": "Ein heil stol",
     "options": [
      "Ombruk",
      "Restavfall",
      "Farleg avfall"
     ],
     "correct": 0
    },
    {
     "prompt": "Tom målingsboks med restar",
     "options": [
      "Metall",
      "Farleg avfall",
      "Papir"
     ],
     "correct": 1
    },
    {
     "prompt": "Rein papp",
     "options": [
      "Hageavfall",
      "Restavfall",
      "Papir/papp"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "kvist",
  {
   "step": 1,
   "intro": "Kari: Eg har klipt hekken. Hekken er no større enn huset.",
   "title": "Last og sikre",
   "outro": "Kari: Det var berre fyrste halvdel av hekken.",
   "rounds": [
    {
     "prompt": "Kva kjem nedst?",
     "options": [
      "Lause lauv",
      "Tunge greiner",
      "Lett presenning"
     ],
     "correct": 1
    },
    {
     "prompt": "Korleis legg du småkvist?",
     "options": [
      "Jamnt mellom greinene",
      "På draget",
      "Hengande over sida"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva sikrar det lause?",
     "options": [
      "Ingenting",
      "Berre bakluka",
      "Nett og eigna sikring"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "per",
  {
   "step": 0,
   "intro": "Per: Du, forresten, grillrista minner meg om ein tur i 1997.",
   "title": "Smalltalk Escape",
   "outro": "Per: Der er grillrista! Takk. Eg skal berre … nei, eg sparer resten til neste gong.",
   "rounds": [
    {
     "prompt": "Per har mista grillrista. Kva spør du om?",
     "options": [
      "Kvar såg du ho sist?",
      "Korleis var ferien i 1997?",
      "Har du nye grillhistorier?"
     ],
     "correct": 0
    },
    {
     "prompt": "Han byrjar på ei ny historie. Kva gjer du?",
     "options": [
      "Spør om den andre grillen",
      "Styr praten tilbake til ombruk",
      "Fortel di eiga historie"
     ],
     "correct": 1
    },
    {
     "prompt": "Du har fått sporet. Kva seier du?",
     "options": [
      "Me tek ein kaffi til",
      "Fortel meir om naboen",
      "Eg må stikka, BIR stenger om 10 minutt"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "vigdis",
  {
   "step": 1,
   "intro": "Vigdis: Vaflane må fram heile. Dommaren er strengare enn Mattilsynet.",
   "title": "Vaffelkasse-logistikk",
   "outro": "Vigdis: Perfekt. Vaffelen har framleis fire hjørne. Nesten.",
   "rounds": [
    {
     "prompt": "Plasser den tunge rørekassa.",
     "options": [
      "Høgt på mjuke kassar",
      "Lågt og sentrert",
      "Utanfor karmen"
     ],
     "correct": 1
    },
    {
     "prompt": "Kva leverer du fyrst?",
     "options": [
      "Kassane merkte dommarbord",
      "Tomkassane",
      "Bordduken"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva kontrollerer du før avreise?",
     "options": [
      "Om radioen er høg nok",
      "Om vaflane er runde",
      "At lasta er sikra og stabil"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "post",
  {
   "step": 1,
   "intro": "Petra: Pakka er adressert til «han med den grøne døra». Heile bygda har grøne dører.",
   "title": "Adressejakt",
   "outro": "Petra: Endeleg ei pakke som kom fram før ho vart returnert.",
   "rounds": [
    {
     "prompt": "Merkelapp: Helse, mottak 2. Kva stad passar?",
     "options": [
      "Rådhuset",
      "Helsesenter",
      "Sagbruket"
     ],
     "correct": 1
    },
    {
     "prompt": "To like pakkar. Kva kontrollerer du?",
     "options": [
      "Sporingsnummeret",
      "Fargen på teipen",
      "Kven som ser mest travel ut"
     ],
     "correct": 0
    },
    {
     "prompt": "Rett pakke er identifisert. Kva gjer du?",
     "options": [
      "Byt merkelapp",
      "Opne pakken",
      "Lever til rett mottak"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "fool",
  {
   "step": 1,
   "intro": "Nils: Eg fann opp ei stropp som strammar seg sjølv. Ho stramma dessverre naboen sin postkasse.",
   "title": "Verkstadfeilsøking",
   "outro": "Nils: Då må eg berre snu teikninga opp ned.",
   "rounds": [
    {
     "prompt": "Stroppa er skadd. Kva vel du?",
     "options": [
      "Knyt ein knute i skaden",
      "Ny uskadd stropp",
      "Skjul skaden med teip"
     ],
     "correct": 1
    },
    {
     "prompt": "Kva skal stroppa festast i?",
     "options": [
      "Godkjende festepunkt",
      "Plastskjermen",
      "Nasehjulet"
     ],
     "correct": 0
    },
    {
     "prompt": "Før transporten?",
     "options": [
      "Køyr og sjå",
      "Stram alt maksimalt utan vurdering",
      "Kontroller last og sikring"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "bjarte",
  {
   "step": 0,
   "intro": "Bjarte: Eg har aldri rygga med hengar, men eg veit nøyaktig korleis du bør gjera det.",
   "title": "Presisjonsbrief",
   "outro": "Bjarte: Det var faktisk akkurat slik eg hadde tenkt å gjera det.",
   "rounds": [
    {
     "prompt": "Før rygging inn på eit trongt område?",
     "options": [
      "Gje full gass",
      "Sjekk fri plass og sikt",
      "Snu på handbrekket"
     ],
     "correct": 1
    },
    {
     "prompt": "Hengaren byrjar å saksa.",
     "options": [
      "Stopp og rett opp ved å køyra fram",
      "Rygg fortare",
      "Styr endå meir"
     ],
     "correct": 0
    }
   ]
  }
 ],
 [
  "sladre",
  {
   "step": 1,
   "intro": "Sissel: Eg har ei kjelde. Kjelda har ei kjelde. Ho har ikkje kjelde.",
   "title": "Faktajakt",
   "outro": "Sissel: Eg skal fortelja at eg ikkje fortel dette vidare.",
   "rounds": [
    {
     "prompt": "Påstanden: Tanja er forbode i sentrum. Kva tel som dokumentasjon?",
     "options": [
      "Eit rykte på Benzen",
      "Eit offisielt vedtak",
      "Ein sint kommentar"
     ],
     "correct": 1
    },
    {
     "prompt": "Vedtaket gjeld ei stengd gate, ikkje tilhengjarar. Kva melder du?",
     "options": [
      "Berre gata er stengd",
      "Alle tilhengjarar er forbodne",
      "Ingen reglar gjeld"
     ],
     "correct": 0
    },
    {
     "prompt": "Kven får oppklaringa?",
     "options": [
      "Berre rivalane",
      "Ingen",
      "Sissel og dei som høyrde ryktet"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "frode",
  {
   "step": 0,
   "intro": "Frode: Fisken var så stor at Tanja må ha vakse i natt.",
   "title": "Fangstkontroll",
   "outro": "Frode: Det var faktisk ein større fisk før me målte han.",
   "rounds": [
    {
     "prompt": "Tre kassar: fisk, is, tom emballasje. Kva står lågt?",
     "options": [
      "Tom emballasje",
      "Den tyngste kassa",
      "Alt på eitt hjørne"
     ],
     "correct": 1
    },
    {
     "prompt": "Kva held fangsten på plass?",
     "options": [
      "Sikra kassar og eigna stropp",
      "Berre isen",
      "Ei laus avis"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva må du sjekka før levering?",
     "options": [
      "Om fisken likar musikken",
      "Om du kan køyra fortare",
      "At lok og last er sikra"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "svein",
  {
   "step": 1,
   "intro": "Svein: Me er ein liten sykkelklubb. Berre 32 av oss kjem på trening i dag.",
   "title": "Servicepunkt",
   "outro": "Svein: No har me både pumpe og ein reservepumpe til reservepumpa.",
   "rounds": [
    {
     "prompt": "Bakdekket er flatt. Kva tek du med?",
     "options": [
      "Kaffikopp",
      "Pumpe og lappesaker",
      "Teltduk"
     ],
     "correct": 1
    },
    {
     "prompt": "Ein laus sykkel i hengaren?",
     "options": [
      "Fest han med eigna sikring",
      "Legg han på toppen utan feste",
      "La styret stikka ut"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva gjer du ved syklistane?",
     "options": [
      "Press deg forbi",
      "Tut til dei flyttar seg",
      "Vent til trygg passering"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "tor",
  {
   "step": 1,
   "intro": "Tor: Traktor er ikkje eit transportmiddel. Det er ein livsstil.",
   "title": "Gjerdeverkstaden",
   "outro": "Tor: Eg innrømmer at ein tilhengjar av og til er praktisk.",
   "rounds": [
    {
     "prompt": "Den lange stonga er for lang for kassa. Kva gjer du?",
     "options": [
      "Tving henne på skrå",
      "Planlegg lovleg og forsvarleg transport",
      "Balanser henne på draget"
     ],
     "correct": 1
    },
    {
     "prompt": "Kva ligg stabilt nedst?",
     "options": [
      "Tunge, stabile materialar",
      "Laust nett",
      "Små lauv"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva kontrollerer du før du køyrer?",
     "options": [
      "Berre traktoren",
      "Kor fort andre køyrer",
      "Sikring, plassering og eventuell merking"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "camilla",
  {
   "step": 3,
   "intro": "Camilla: Nokon har brukt teltstonga som kommunal flaggstong. Me har gjester i kveld.",
   "title": "Campingbygging",
   "outro": "Camilla: Tanja har fått sitt fyrste overnattingsgjestekonsept.",
   "rounds": [
    {
     "prompt": "Kva monterer du på den tomme og parkerte hengaren fyrst?",
     "options": [
      "Teltduk laus i vinden",
      "Stabilt underlag/madrass",
      "Stropp rundt gjesten"
     ],
     "correct": 1
    },
    {
     "prompt": "Kva held teltduken oppe?",
     "options": [
      "Monterte teltstenger",
      "Vaffelgaffelen",
      "Nasehjulet"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva kjem sist?",
     "options": [
      "Start bilen",
      "Ta av alle festepunkt",
      "Fest teltduken og kontroller oppsettet"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "professor",
  {
   "step": 1,
   "intro": "Pål: Det finst inga dispensasjon frå tyngdekrafta.",
   "title": "Balanselaboratoriet",
   "outro": "Pål: Fysikken er nøgd. Kommunen har ikkje svart enno.",
   "rounds": [
    {
     "prompt": "To like tunge kassar: vel balansert plassering.",
     "options": [
      "Begge på venstre side",
      "Ein på kvar side, lågt",
      "Begge høgt bak"
     ],
     "correct": 1
    },
    {
     "prompt": "For tung last heilt bak kan gje?",
     "options": [
      "For låg kulelast og dårleg stabilitet",
      "Gratis drivstoff",
      "Betre svingar"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva krevst før køyring?",
     "options": [
      "Berre stengt luke",
      "Sjekk fargen",
      "Kontroller vekt, kulelast og sikring"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "gunnar",
  {
   "step": 1,
   "intro": "Gunnar: Gaupen treng ikkje så mange stropper. Han har sjølvtillit.",
   "title": "Stroppduellen",
   "outro": "Gunnar: Greitt. Tanja vann denne. Ikkje skriv det på Facebook.",
   "rounds": [
    {
     "prompt": "Vel uskadd sikringsutstyr.",
     "options": [
      "Frynsa stropp",
      "Stropp med rett kapasitet",
      "Gammal hyssing"
     ],
     "correct": 1
    },
    {
     "prompt": "Vel korrekt feste.",
     "options": [
      "Eigna festepunkt på hengaren",
      "Støttehjulet",
      "Støtfangaren"
     ],
     "correct": 0
    },
    {
     "prompt": "Stroppa ligg mot skarp kant.",
     "options": [
      "Stram hardare",
      "Lat ho liggja",
      "Bruk kantvern eller endra føring"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "tommy",
  {
   "step": 0,
   "intro": "Tommy: Det handlar om presisjon. Eg har måleband.",
   "title": "Tysse-kontrollen",
   "outro": "Tommy: Målebandet seier at du vann. Eg må akseptera det.",
   "rounds": [
    {
     "prompt": "Kva tel i denne duellen?",
     "options": [
      "Høgast fart",
      "Kontrollert transport og rygging",
      "Flest hornsignal"
     ],
     "correct": 1
    },
    {
     "prompt": "Når du er feilvinkla?",
     "options": [
      "Stopp og korriger",
      "Fortset bakover",
      "Skru av kamera"
     ],
     "correct": 0
    }
   ]
  }
 ],
 [
  "trine",
  {
   "step": 1,
   "intro": "Trine: Ein god hengar er ein som kjem fram med same innhald som han starta med.",
   "title": "Tredal sin lastrevisjon",
   "outro": "Trine: Tanja held mål. Det gjer faktisk du òg.",
   "rounds": [
    {
     "prompt": "Kva lastesenter gir betre kontroll?",
     "options": [
      "Høgt og langt bak",
      "Lågt, balansert med korrekt kulelast",
      "Alt på éi side"
     ],
     "correct": 1
    },
    {
     "prompt": "Etter ein kort tur bør du?",
     "options": [
      "Sjekka last og sikring",
      "Løysa stroppene",
      "Opna bakluka under køyring"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva gjer du om sikringa har flytta seg?",
     "options": [
      "Aukar farten",
      "Vent til neste dag",
      "Stopp trygt og sikre på nytt"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "knut",
  {
   "step": 3,
   "intro": "Knut: Saksframlegget manglar vedlegget til vedlegget. Vedlegget til vedlegget manglar òg vedlegg.",
   "title": "Dokumentkabalen",
   "outro": "Knut: Saksmappe komplett. No må me berre laga ei ny framside.",
   "rounds": [
    {
     "prompt": "Kva kjem fyrst?",
     "options": [
      "Endeleg godkjenning",
      "Saksframlegg og mandat",
      "Referat frå neste møte"
     ],
     "correct": 1
    },
    {
     "prompt": "Kva legg du ved før handsaming?",
     "options": [
      "Relevante fagfråsegner",
      "Ein tilfeldig kopi",
      "Kaffimenyen"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva avsluttar dokumentpakka?",
     "options": [
      "Eit udatert rykte",
      "Ein tom perm",
      "Komplett, identifiserbar sak til handsaming"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "mayor",
  {
   "step": 3,
   "intro": "Odd: Me har vedteke eit budsjett på null. Det er historisk lågt.",
   "title": "Byfestlogistikk",
   "outro": "Odd: Nullbudsjettet heldt! Det gjorde scena òg.",
   "rounds": [
    {
     "prompt": "Kva leverer du før arrangementet?",
     "options": [
      "Vaflar til neste år",
      "Sceneutstyr før publikum kjem",
      "Referatet etter festen"
     ],
     "correct": 1
    },
    {
     "prompt": "Kva må haldast ope?",
     "options": [
      "Tilkomst og rømmingsveg",
      "Heile parkeringsplassen til Tanja",
      "Ingenting"
     ],
     "correct": 0
    },
    {
     "prompt": "Kva må vera på plass før du melder ferdig?",
     "options": [
      "Eit nytt utval",
      "Større budsjett",
      "Trygg scene og avklart leveringsområde"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "elk",
  {
   "step": 4,
   "intro": "Rolf: Eg trudde elgen var utrydda, så eg skrudde ned skiltet. Eg ante ikkje at det var konfirmasjonsbiletet hans! Tanja: Det var sårt, Rolf. Og elgen er ikkje utrydda. Elgopaten finst nemleg.",
   "title": "Forsoning",
   "outro": "Elgopaten: HRRRM … (eit venleg nikk). Tanja: Konfirmasjonsbiletet er på plass, og du er høgst levande. No er me vener! Du kan få sitja på i meg når eg er tom.",
   "rounds": [
    {
     "prompt": "Rolf trudde elgen var utrydda. Kva har me lært?",
     "options": [
      "Rolf har alltid rett",
      "Elgopaten finst jo!",
      "Elgen er eit kommunalt rykte"
     ],
     "correct": 1
    },
    {
     "prompt": "Kvifor var det så sårt at Rolf fjerna elgskiltet?",
     "options": [
      "Det var konfirmasjonsbiletet hans",
      "Han likte skruane",
      "Han ville ha rundkøyring"
     ],
     "correct": 0
    },
    {
     "prompt": "Konfirmasjonsbiletet er tilbake. Kva seier Tanja?",
     "options": [
      "Me fjernar skiltet igjen",
      "Me må ha eit nytt kommunalt utval",
      "Unnskyld. Vil du bli venen min?"
     ],
     "correct": 2
    }
   ]
  }
 ],
 [
  "rolf",
  {
   "step": 5,
   "intro": "Rolf: Det er eit alvorleg hol i planverket. Fjordbyen manglar ei kommunal handbok for påboden tilhengjarvask og spa! Benzen skal greia ut vaskehjelp med ekstra mjuke kostar og såpe med ekstra mykje skum. Tanja: Endeleg ei sak av nasjonal interesse.",
   "title": "Sluttbehandling av spa-handboka",
   "outro": "Rolf: Handboka er vedteken. Benzen er pålagd å greia ut vaskehjelp med ekstra mjuke kostar og såper med ekstra mykje skum. Eg har til og med fjerna kravet om eit nytt utval. Tanja: No snakkar me! Elgopaten: HRRRM!",
   "rounds": [
    {
     "prompt": "Kva skal vera den kommunale standarden for tilhengjarvask?",
     "options": [
      "Vask med stålbørste",
      "Ekstra mjuke kostar, mykje skum og eigna vaskeplass",
      "Berre eit nytt kommunalt skjema"
     ],
     "correct": 1
    },
    {
     "prompt": "Kva har Benzen fått pålegg om å greia ut?",
     "options": [
      "Vaskehjelp for tilhengjarar med mjuke kostar og ekstra skumsåpe",
      "Eit nytt elgskilt utan elg",
      "Å leggja ned heile bensinstasjonen"
     ],
     "correct": 0
    },
    {
     "prompt": "Alle fråsegner ligg føre. Kva gjer Rolf?",
     "options": [
      "Utset utan grunn",
      "Fjern elgskiltet igjen",
      "Vedta kommunal handbok for påboden tilhengjarvask og spa"
     ],
     "correct": 2
    }
   ]
  }
 ]
]);
export function sceneFor(j){return j?.def.story?scenes[j.def.npc]??null:null}
export function taskFor(j){if(j?.def?.id==='story:rolf'&&j.i===benzenStudy.step)return benzenStudy;const s=sceneFor(j);return s&&s.step===j.i?s:null}
export function newTask(){return {round:0,mistakes:0,done:false,feedback:''}}
export function answerTask(task,scene,choice){if(!task||task.done||!scene||!Number.isInteger(choice))return false;const r=scene.rounds[task.round];if(!r||choice<0||choice>=r.options.length)return false;if(choice!==r.correct){task.mistakes++;task.feedback='Ikkje heilt. Sjå på oppgåva ein gong til.';return false}task.round++;task.done=task.round===scene.rounds.length;task.feedback=task.done?'Godkjent!':'Rett. Neste del.';return true}
export function taskPassed(j){const s=taskFor(j);return !s||!!j.storyTasks?.[j.i]?.done}
export function storyMistakes(j){return Object.values(j.storyTasks??{}).reduce((n,t)=>n+(t.mistakes||0),0)}
