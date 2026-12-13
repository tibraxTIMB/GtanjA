// Warm, lightly suggestive trailer humour; manoeuvring instructions always take priority.
export const lines=Object.freeze({
  "contact": [
    "Oi, den var litt nær. Stopp, så finn me ut av det.",
    "Betongen står støtt, men eg vil helst sleppa å testa han. Stopp litt.",
    "Ein liten bomtur. Stopp og sjekk før me prøver igjen."
  ],
  "ready": [
    "No står eg perfekt ved kroken din. Du kan låsa koplinga!",
    "Der ja! Rett på kroken. Lås koplinga, så er me eit lag.",
    "Du og eg, altså. Lås koplinga, så er me på rett veg."
  ],
  "overshoot": [
    "Eit par centimeter for mykje. Køyr litt fram att.",
    "Nesten! Litt fram att, så sit det."
  ],
  "alignment": [
    "Me står litt på skeiva. Rett opp bilen, så møtest me fint.",
    "Rett opp litt, du. Eg har god tid."
  ],
  "sideLeft": [
    "Eg er litt til venstre for kula di. Sjekk spegelen.",
    "Litt til venstre finn du meg. Små korrigeringar."
  ],
  "sideRight": [
    "Eg er litt til høgre for kula di. Sjekk spegelen.",
    "Litt til høgre finn du meg. Små korrigeringar."
  ],
  "close": [
    "No snakkar me centimeter. Brems mjukt, du.",
    "Dei siste centimetrane er halve moroa. Brems sjølv.",
    "No er du nære! Ta det heilt roleg og brems mjukt."
  ],
  "approach": [
    "Kom roleg bakover, du. Eg ventar på deg.",
    "Ta den tida du treng. Eg har ikkje akkurat noko å rekkja.",
    "Rygg roleg mot meg. Me har god tid, begge to."
  ],
  "danger": [
    "Au, no blir eg vel skeiv! Stopp og køyr litt fram att.",
    "No må me ta ein liten tenkjepause. Stopp og rett opp."
  ],
  "warning": [
    "No byrjar eg å stå litt vel på skrå. Rett opp litt.",
    "Me er i ferd med å laga ein krøll. Reduser vinkelen."
  ],
  "finish": [
    "Så fint eg står! Berre finjuster og stopp.",
    "Dette ser lovande ut. Litt finjustering, så kan me ta kaffipausen."
  ],
  "growing": [
    "No aukar vinkelen vår. Tid for litt motstyring.",
    "Litt motstyring no, så slepp me ein ekstra runde."
  ],
  "fast": [
    "Me skal ikkje setja fartsrekord her. Senk farten.",
    "Ta det rolegare, du. Eg har ikkje noko møte klokka tre."
  ],
  "arcade": [
    "Dette går fint! Hald auge med kvar eg svingar.",
    "Eg heng med, bokstaveleg tala. Pass på svingane mine.",
    "Du tek rattet, eg tek resten. Hald auge med bakenden min."
  ],
  "academy": [
    "Mjukt på rattet, du. Sjå i begge speglane.",
    "Du og eg finn ut av dette. Små rattutslag.",
    "Små rørsler gjer store underverk. Bruk begge speglane."
  ],
  "wire": [
    "Fest tryggingswiren min. Eg vil gjerne vera med heilt fram.",
    "Fest wiren, du. Greitt å ha litt ekstra tryggleik på tur."
  ],
  "plug": [
    "Støpselet, takk. Eg vil gjerne kunna blinka til deg.",
    "Kopla til straumen, så får eg lys i kvardagen."
  ],
  "jack": [
    "Hev nasehjulet mitt, så er me klare for tur.",
    "Nasehjulet opp, takk. Eg treng ikkje tre hjul på landevegen."
  ],
  "depart": [
    "No har du meg på kroken. Kvar skal me i dag?",
    "Fast på kroken og lysa i orden. Då er me klare, du og eg!"
  ],
  "detach": [
    "Skal me ta ein liten pause? Støttehjul ned, straum og wire frå, så opnar me koplinga.",
    "Set meg fint frå deg. Støttehjul ned, straum og wire frå, så opnar me koplinga."
  ],
  "parked": [
    "Her står eg godt. Du kjem vel att?",
    "Takk for turen! Eg skal passa på plassen så lenge."
  ],
  "town": ["Det er mykje å sjå i Fjordbyen. Me treng ikkje ta alt på éin tur.","Eg har ingen eigen kalender. Men ein kaffipause høyrest fint ut."],
  "loaded": ["No har me litt å bera på. Mjuke svingar, takk.","Eg er klar for tur med lass. Du tek styringa."],
  "delivered": ["Då var det lasset i boks. Eller rettare sagt i container.","Godt levert! Skal me ta ein roleg tur vidare?"],
  "meeting": ["Det ser ut som nokon har tid til ein prat.","Me kan godt stoppa og helsa. Eg står her."],
  "passed": [
    "Du verden, så fint du fekk meg på plass!",
    "Der sat han! No byrjar me verkeleg å kjenna kvarandre."
  ]
});
const state=new Map();export function tanjaLine(key,channel='drive',now=Date.now()){const variants=lines[key];if(!variants)return '';const old=state.get(channel);if(old?.key===key&&now-old.at<14000)return variants[old.index];const index=old?.key===key?(old.index+1)%variants.length:old?.counts?.[key]!==undefined?(old.counts[key]+1)%variants.length:0;state.set(channel,{key,index,at:now,counts:{...old?.counts,[key]:index}});return variants[index]}
