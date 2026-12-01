// Warm, lightly suggestive trailer humour; manoeuvring instructions always take priority.
export const lines=Object.freeze({
  "contact": [
    "Oi! Eg likar nærkontakt, men ikkje med betong. Stopp litt.",
    "Den der kjende eg heilt bak i understellet. Stopp og sjekk.",
    "Me treng ikkje bli så intime med veggen. Stopp og korriger."
  ],
  "ready": [
    "No står eg perfekt ved kroken din. Lås koplinga, då!",
    "Du traff akkurat der du skulle. No kan du låsa koplinga.",
    "Sjå der, ja. Rett på kroken! Lås meg fast."
  ],
  "overshoot": [
    "Litt for ivrig, du! Køyr nokre centimeter fram att.",
    "No kom du litt for langt. Fram att, berre eit lite stykke."
  ],
  "alignment": [
    "Rett opp litt. Eg likar at me møtest på same linje.",
    "Du kjem litt skeivt på meg. Rett opp bilen først."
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
    "Ikkje bli for ivrig no. Dei siste centimetrane tel.",
    "Å, så nære! Hald farten nede og brems sjølv."
  ],
  "approach": [
    "Rygg roleg inn mot meg. Eg fell for folk med god kontroll.",
    "Ta det med ro, eg har ikkje tenkt å gå nokon stad.",
    "Kom litt nærare, du. Eg lovar å stå heilt stille."
  ],
  "danger": [
    "Au, no blir eg heilt knekt! Stopp og køyr fram att.",
    "Den vinkelen toler ikkje forholdet vårt. Stopp og rett opp."
  ],
  "warning": [
    "Eg er mjuk i draget, men det finst grenser. Rett opp litt.",
    "Me er på veg inn i ein litt vrien positur. Reduser vinkelen."
  ],
  "finish": [
    "Å, så fint eg står! Berre finjuster og stopp.",
    "Du veit kvar du skal ha meg. Finjuster og stopp mjukt."
  ],
  "growing": [
    "Ikkje meir på skrå no. Tid for litt motstyring.",
    "Vinkelen aukar, kjære sjåfør. Kontra før det blir for mykje."
  ],
  "fast": [
    "Eg likar tempo, men ikkje akkurat her. Senk farten.",
    "Ingen grunn til å bli ferdig så fort. Ta det rolegare."
  ],
  "arcade": [
    "Dette går fint, du. Hald auge med bakenden min.",
    "Eg heng med! Pass berre på svingane mine.",
    "Fint samarbeid. Du tek rattet, eg tek bakparten."
  ],
  "academy": [
    "Mjukt på rattet, du. Sjå i begge speglane.",
    "Du og eg, me finn ut av det. Små rattutslag.",
    "Eg likar ein sjåfør med fingerspisskjensle. Små rattutslag og begge speglar."
  ],
  "wire": [
    "Fest tryggingswiren min. Eg vil helst ikkje bli laus i svingane.",
    "Litt ekstra tryggleik skadar aldri eit godt forhold. Fest wiren."
  ],
  "plug": [
    "Støpselet, takk. Eg vil gjerne at det skal gnista mellom oss, men helst ikkje i kontakten.",
    "Kopla til straumen, så kan eg blinka til deg."
  ],
  "jack": [
    "Hev nasehjulet mitt, så er eg klar for å bli med deg.",
    "No kan du få meg opp på hjula. Hev nasehjulet."
  ],
  "depart": [
    "Fast på kroken, med lys og det heile. No tek me oss ein tur!",
    "Du har meg på kroken no. Ikkje skuff meg!"
  ],
  "detach": [
    "Skal du verkeleg setja meg frå deg? Støttehjul ned, straum og wire frå, så opnar me koplinga.",
    "Me kan ta ein liten pause. Støttehjul ned, straum og wire frå, så opnar me koplinga."
  ],
  "parked": [
    "Her står eg fint. Du kjem vel att?",
    "Det var koseleg å vera på kroken din. Me sjåast!"
  ],
  "passed": [
    "For ein plassering! Eg kunne ikkje ha gjort det betre sjølv.",
    "Der sat han! Du har verkeleg fått dreisen på bakenden min."
  ]
});
const state=new Map();export function tanjaLine(key,channel='drive',now=Date.now()){const variants=lines[key];if(!variants)return '';const old=state.get(channel);if(old?.key===key&&now-old.at<14000)return variants[old.index];const index=old?.key===key?(old.index+1)%variants.length:old?.counts?.[key]!==undefined?(old.counts[key]+1)%variants.length:0;state.set(channel,{key,index,at:now,counts:{...old?.counts,[key]:index}});return variants[index]}
