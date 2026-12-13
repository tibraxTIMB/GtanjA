// FOLKELIV: original authored personalities, contextual dialogue and bounded local memory.
const raw={
berit:['Sorteringssjefen','Eg har orden på containerane. Folk er ei anna sak.','Ein ryddig runde er den beste runden.'],
kari:['Ombruksentusiasten','Eg fann ein stol som fortener eit nytt liv.','Det meste kan få ein ny sjanse.'],
roger:['Den grundige','Eg har sjekka mottaka. To gonger.','Rett mottak først, kaffien etterpå.'],
peder:['Papirfilosofen','Papp er undervurdert. Har du prøvd å bretta ei avis i motvind?','Flat papp, høgt humør.'],
arne:['Praktikaren','Eg likar lass der alt har sin plass.','Godt arbeid synest ikkje alltid, men ein merkar det.'],
sissel:['Den ryddige','Hageavfall er greitt. Hagebenken er noko anna.','Det går fort når me sorterer rett.'],
mayor:['Møtepolitikaren','Eg har opna dagen med eit møte om dagens opning.','Me tek saka vidare til eit høveleg møte.'],
knut:['Referatmeisteren','Referatet er ferdig. No manglar berre møtet.','Eg har notert det i margen.'],
camilla:['Campingverten','Fjordutsikta er inkludert. Vêret har eg ikkje ansvar for.','Ein god plass gjer halve ferien.'],
frode:['Fiskaren','I dag var fisken nesten like lang som historia mi.','Det er alltid ein større fisk.'],
svein:['Sykkelentusiasten','Eg tok ein liten oppvarmingstur. Berre opp den bratte bakken.','Me får dela vegen, både hjul og hengar.'],
post:['Bodberaren','Eg har ein pakke med svært ambisiøs adresse.','Rett stad er viktigare enn raskaste veg.'],
clown:['Byfestmakaren','Eg øver på å gå alvorleg. Det går dårleg.','Det er kunst å gjera ein feil med stil.'],
satire:['Kommentatoren','Eg les lokalavisa bakfrå. Då kjem rettingane først.','Det er mykje komikk i eit referat.'],
gunnar:['Rivalen','Jasså, Tanja på tur igjen?','Me kan vera usamde om hengaren og samde om vegen.'],
tommy:['Presisjonskøyraren','Eg tel korrigeringar, ikkje skryt.','Små rattutslag. Store resultat.'],
trine:['Den sindige rivalen','Ein god tur er ein tur der alt kjem fram.','Eg vurderer resultatet, ikkje showet.'],
per:['Historieforteljaren','Du, eg skal berre fortelja ein liten ting.','Det var eigentleg byrjinga på ei anna historie.'],
kvist:['Hageentusiasten','No har hekken fått sin årlege diskusjon med saksa.','Det veks alltid noko nytt.'],
bjarte:['Sjølvutnemnd sakkunnig','Eg har tenkt ut ei løysing. I teorien.','Eg var nesten heilt einig med meg sjølv.'],
sladre:['Bygdenytt','Eg har høyrt noko. Det er ikkje det same som at det stemmer.','Eg seier berre det eg veit. Og litt om kva eg lurer på.'],
tor:['Gardbrukaren','Vêret bestemmer meir enn kalenderen.','Ein får gjera arbeidet når tilhøva er rette.'],
vigdis:['Kaféverten','Det luktar vaffel. Det er eit godt utgangspunkt for dagen.','Ta vare på folk, så kjem dei att.'],
rolf:['Planleggjaren','Ein god møteplass må ha betre tilkomst enn eit sakspapir.','Me må sjå heilskapen, ikkje berre teikninga.'],
child:['Oppfinnaren','Eg har teikna ein tilhengjar som kan gå på månen!','Men kvifor kan me ikkje prøva?'],
professor:['Fysikaren','Ein meter er ein meter, også når ein har dårleg tid.','Mål først. Konkluder etterpå.'],
writer:['Manusforfattaren','Du kjem akkurat i tide til neste scene.','Ein god slutt treng ikkje vera slutten på alt.'],
philosopher:['Tenkaren','Er det lasset eller reisa som gir turen meining?','Det er skilnad på å ha det travelt og å ha eit mål.'],
fool:['Oppfinnaren utan filter','Eg fann bruksrettleiinga. Ho låg under prosjektet.','Eg lærer litt kvar gong noko ikkje verkar.']
};
export const profiles=Object.freeze(Object.fromEntries(Object.entries(raw).map(([id,[style,greeting,reflection]])=>[id,{style,greeting,reflection}])));
const clean=v=>typeof v==='string'?v.slice(0,220):'';
export function contextChoices(s){const a=[];if(!s.usedContext?.life)a.push({id:'context:life',label:'Korleis går dagen?'});if(s.context?.completed&&!s.usedContext?.past)a.push({id:'context:past',label:'Hugsar du førre oppdraget?'});if(s.context?.job&&!s.usedContext?.job)a.push({id:'context:job',label:'Eg er på oppdrag no'});if(s.context?.load>0&&!s.usedContext?.load)a.push({id:'context:load',label:'Kva synest du om lasset?'});if(s.context?.news&&!s.usedContext?.rumour)a.push({id:'context:rumour',label:'Kva skjer i bygda?'});if(s.memory.visits>1&&!s.usedContext?.memory)a.push({id:'context:memory',label:'Me har møttest før'});return a.slice(0,4)}
export function contextualReply(s,id){const p=profiles[s.id]??profiles.per,c=s.context??{},k=id.slice(8);if(k==='life')return p.greeting+' '+(c.period==='evening'?'Det går mot kveld.':c.period==='morning'?'Dagen er ung.':'Me har enno litt av dagen att.');if(k==='past')return 'Jau, eg hugsar at du fullførte '+c.completed+' oppdrag for meg. '+p.reflection;if(k==='job')return 'Så du held på med «'+clean(c.job)+'». '+p.reflection;if(k==='load')return Math.round(c.load)+' kg på Tanja, seier du? '+(['arne','berit','professor','tommy','trine','bjarte'].includes(s.id)?'Hald lasset sikra og køyr mjukt.':p.reflection);if(k==='rumour')return 'Fjordbyen Tidende melder: '+clean(c.news)+'. '+(s.id==='sladre'?'Det er det avisa seier, i alle fall.':p.reflection);if(k==='memory')return 'Jau, dette er møte nummer '+s.memory.visits+'. '+(s.memory.last?'Sist var me innom '+s.memory.last.toLowerCase()+'. ':'')+p.reflection;return null}
export function greeting(s,opening){const p=profiles[s.id];if(!p)return opening;return (s.memory.visits===1?p.greeting:s.memory.last?'Godt å sjå deg att. Sist snakka me om '+s.memory.last.toLowerCase()+'.':p.reflection)+' '+opening}
