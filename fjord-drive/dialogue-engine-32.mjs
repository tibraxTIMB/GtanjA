import {anthology} from './dialogue-data-32.mjs';
export const EXIT='Eg må stikka, BIR stenger om 10 minutt.';
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const moods=['nysgjerrig','kritisk','tøysete'];
const reactions={
child:['Å! Kan me testa det?','Men kvifor ikkje?','Haha, det må me teikna!'],
professor:['Eit godt utgangspunkt.','Vitskap krev gode motargument.','Ein hypotese med uvanleg låg sannsynlegheit.'],
writer:['Det er ein god replikk.','Der har me konflikten.','Det går rett i tredje akt.'],
philosopher:['Eit interessant perspektiv.','Då må me utfordra premissen.','Det absurde kan òg avsløra noko sant.'],
fool:['No lærte eg noko!','Var det ikkje slik, altså?','Det kunne eg faktisk ha gjort.'],
clown:['Fram med rekvisittane!','Ein skeptikar på første rad.','Eg bookar deg til neste framsyning.'],
satire:['Det kjem neppe i saksframlegget.','Endeleg ei kritisk røyst.','Eg sender det til lokalavisa.'],
per:['Nettopp! Det minner meg om noko.','Vent, eg må forklara bakgrunnen.','Det var akkurat det svogeren sa.']
};
const general=['Godt du spør.','Det er eit rimeleg spørsmål.','No begynner det å bli interessant.'];
const endings={per:'Jau, sjølvsagt. Eg skal berre ... nei, køyr du!',berit:'Då får du koma deg av garde. Sorter rett!',philosopher:'Tida er knapp, men tanken kan reisa vidare.',fool:'BIR? Eg trudde det var stengt i går. Lukke til!',clown:'Takk for framsyninga! Køyr pent.',satire:'Det blir protokollført som ei brå avslutning.',child:'Ha det! Hils Tanja!',professor:'God tur. Hugs at fysikken gjeld på heile vegen.',writer:'Ei perfekt avslutningsreplikk. Slutttekst!'};
export const fresh=()=>({visits:0,bond:0,knowledge:0,humour:0,topics:{},last:null,exits:0});
export function begin(n,previous,context={}){
 const memory={...fresh(),...previous,topics:{...(previous?.topics??{})}};const old=memory.last;
 const topics=anthology[n.id]??anthology.per;const order=topics.map((t,i)=>({i,count:memory.topics[t[0]]||0})).sort((a,b)=>a.count-b.count||a.i-b.i);
 const topic=order[0].i;memory.visits++;
 const s={id:n.id,name:n.name,topics,topic,phase:'opening',turns:0,last:null,tone:0,rounds:0,memory,ended:false,context,seen:[topic]};
 const greeting=old?'Der er du att! Sist snakka me om '+old.toLowerCase()+'. ':memory.visits===1?'God dag! ':'Godt å sjå deg att. ';
 s.line=greeting+topics[topic][1];return s;
}
export function choices(s){
 if(s.ended)return [];
 let a;
 if(s.phase==='opening')a=[['learn','Fortel meir om '+s.topics[s.topic][0].toLowerCase()+'.'],['challenge','Er det verkeleg slik?'],['joke','Kva ville Tanja ha sagt?']];
 else if(s.phase==='response')a=[['detail','Kva kan me læra av dette?'],['rebut','Eg er ikkje heilt samd.'],['play','Gjer det endå meir absurd!']];
 else a=[['next','Kva meir skjer i bygda?'],['revisit','Eg vil høyra meir om dette.'],['news','Har du høyrt siste nytt?']];
 return [...a,['exit',EXIT]].map(([id,label])=>({id,label}));
}
export function choose(s,id){
 if(s.ended||!choices(s).some(c=>c.id===id))return false;
 if(id==='exit'){s.ended=true;s.memory.exits++;s.memory.last=s.topics[s.topic][0];s.line=endings[s.id]??'Greitt! Me tek resten neste gong. God tur til BIR!';return true}
 const t=s.topics[s.topic],r=reactions[s.id]??general;s.turns++;
 if(s.phase==='opening'){
 const k=['learn','challenge','joke'].indexOf(id);s.tone=k;s.last=id;s.memory.bond=limit(s.memory.bond+(k===1?0:1),-10,100);if(k===0)s.memory.knowledge++;if(k===2)s.memory.humour++;
 s.line=r[k]+' '+t[k+2];s.phase='response';
 }else if(s.phase==='response'){
 if(id==='detail'){s.memory.knowledge++;s.memory.bond=limit(s.memory.bond+1,-10,100);s.line=(s.tone===2?'Spøken til side: ':s.tone===1?'Det er bra å spørja kritisk. ':'Me kan ta med oss dette: ')+t[2]}
 else if(id==='rebut'){s.memory.bond=limit(s.memory.bond-1,-10,100);s.line=(s.tone===0?'Du utfordrar det eg nett forklarte. ':s.tone===2?'Spøk er ikkje eit bevis. ':'Me kan vera usamde. ')+t[3]}
 else {s.memory.humour++;s.memory.bond=limit(s.memory.bond+2,-10,100);s.line=r[2]+' '+t[4]+(s.tone===2?' No har me gått frå idé til fullstendig bygdekaos.':' Det var ikkje det eg hadde tenkt å seia, men greitt!')}
 s.memory.topics[t[0]]=(s.memory.topics[t[0]]||0)+1;s.memory.last=t[0];s.rounds++;s.phase='transition';
 }else{
 if(id==='news'){const news=s.context.news;s.line=news?'Fjordbyen Tidende: '+news+' '+r[s.tone]:'Det er mistenkeleg stille i byen. '+r[s.tone];s.phase='transition';return true}
 if(id==='next'){const next=s.topics.map((v,i)=>({i,c:s.memory.topics[v[0]]||0})).filter(v=>v.i!==s.topic).sort((a,b)=>a.c-b.c||a.i-b.i)[0];s.topic=next?.i??s.topic}
 s.line=(id==='revisit'?'Me tek det frå ein annan vinkel. ':s.memory.bond>=5?'Du er god å prata med. ':'Forresten! ')+s.topics[s.topic][1];s.phase='opening';
 }return true;
}
export const statistics=()=>({characters:Object.keys(anthology).length,topics:Object.values(anthology).reduce((n,v)=>n+v.length,0),authoredLines:Object.values(anthology).reduce((n,v)=>n+v.length*4,0)});
