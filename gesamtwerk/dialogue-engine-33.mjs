import {rivalReply} from './world-play-gr2.mjs?v=gr12';
import {farewell} from './gameplay-revival-gr1.mjs';
import {profiles,contextChoices,contextualReply,greeting} from './folk-life-238.mjs';
import {conversations} from './dialogue-data-33.mjs?v=christmas04';
export const EXIT='Eg må stikka, BIR stenger om 10 minutt.';
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const endings={per:'Jau, sjølvsagt. Eg skal berre ... nei, køyr du!',berit:'Då får du koma deg av garde. Sorter rett!',philosopher:'Tida er knapp, men tanken kan reisa vidare.',fool:'BIR? Eg trudde det var stengt i går. Lukke til!',clown:'Takk for framsyninga! Køyr pent.',satire:'Det blir protokollført som ei brå avslutning.',child:'Ha det! Hils Tanja!',professor:'God tur. Hugs at fysikken gjeld på heile vegen.',writer:'Ei perfekt avslutningsreplikk. Slutttekst!'};
export const fresh=()=>({visits:0,bond:0,knowledge:0,humour:0,topics:{},last:null,exits:0,branches:{}});
export function begin(n,previous,context={}){
 const count=v=>Number.isFinite(v)?Math.max(0,Math.min(100000,Math.floor(v))):0;const counts=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).slice(0,128).filter(([k])=>!['__proto__','constructor','prototype'].includes(k)).map(([k,v])=>[k,count(v)]));const memory={...fresh(),visits:count(previous?.visits),bond:limit(count(previous?.bond),0,100),knowledge:count(previous?.knowledge),humour:count(previous?.humour),exits:count(previous?.exits),topics:counts(previous?.topics),branches:counts(previous?.branches),last:typeof previous?.last==='string'?previous.last.slice(0,100):null};
 const topics=conversations[n.id]??conversations.per;const order=topics.map((t,i)=>({i,count:memory.topics[t.id]||0})).sort((a,b)=>a.count-b.count||a.i-b.i);
 const topic=order[0].i;memory.visits++;
 const s={id:n.id,name:n.name,topics,topic,phase:'opening',turns:0,branch:null,memory,ended:false,context,seen:[],used:{},newsRead:false,stationRead:false,serial:0,usedContext:{},profile:profiles[n.id]?.style??'Bygdefolk'};
 s.line=greeting(s,topics[topic].opening);
 return s;
}
const topicOf=s=>s.topics[s.topic];
const used=s=>s.used[topicOf(s).id]??[];
function available(s){const t=topicOf(s);return t.branches.map((b,i)=>({b,i})).filter(({i})=>!used(s).includes(i)).sort((a,b)=>(s.memory.branches[t.id+':'+a.i+':'+a.b.kind]||0)-(s.memory.branches[t.id+':'+b.i+':'+b.b.kind]||0))}
function option(id,label){return {id,label}}
export function choices(s){
 if(s.ended)return [];
 const t=topicOf(s);let a=[];
 if(s.phase==='answer'){const b=t.branches[s.branch];a.push(option('follow',b.follow));if(b.alternate)a.push(option('alternate',b.alternate));a.push(option('settle','Det var godt å vita.'))}
 else if(s.phase==='opening'){a.push(...available(s).map(({b,i})=>option('branch:'+i,b.q)))}
 else if(s.phase==='followed'&&available(s).length)a.push(option('resume','Eg har eit spørsmål til om '+t.id.toLowerCase()+'.'));
 else if(s.phase==='context'){a.push(...contextFollow(s));if(available(s).length)a.push(option('resume','Tilbake til '+t.id.toLowerCase()+'.'))}
 if(s.phase!=='answer'){
   for(const [i,v] of s.topics.entries())if(i!==s.topic&&(s.used[v.id]?.length??0)<v.branches.length)a.push(option('topic:'+i,'Byt emne: '+v.id.toLowerCase()));
   if(s.context.news&&!s.newsRead&&!s.usedContext.rumour)a.push(option('news','Kva skjer i Fjordbyen akkurat no?'));
   if(s.context.station&&!s.stationRead)a.push(option('station','Kvar skal eg levera neste lass?'));
 }
 return [...a,...(s.phase==='answer'?[]:[...contextChoices(s).filter(c=>c.id!=='context:rumour'||!s.newsRead),...storyContextChoices(s)]),option('exit',farewell(s))];
}

function storyContextChoices(s){
 const c=s.context??{},out=[];if(c.rival&&!s.usedContext.rival)out.push(option('story:rival','Korleis ligg me an i rivaliseringa?'));
 if(s.id==='rolf'&&c.elkMet&&!s.usedContext.elk)out.push(option('story:elk',c.elkFriend?'Korleis går det med konfirmasjonsbiletet?':'Kvifor fjerna du elgskiltet?'));
 if(s.id==='rolf'&&c.spa&&!s.usedContext.spa)out.push(option('story:spa','Kva inneber spa-handboka for Benzen?'));
 if(s.id==='berit'&&c.delivery&&c.station&&!s.usedContext.delivery)out.push(option('story:delivery','Kva skal eg gjera med resten av lasset?'));
 return out;
}
function storyContextReply(s,id){
 const c=s.context??{};
 if(id==='story:rival')return rivalReply(s.id,c.rival);
 if(id==='story:elk')return c.elkFriend?'Konfirmasjonsbiletet er på plass igjen. Elgopaten finst, og eg har korrigert den kommunale teorien.':'Eg trudde elgen var utrydda, så eg skrudde ned skiltet. Eg visste ikkje at det var konfirmasjonsbiletet hans.';
 if(id==='story:spa')return 'Handboka er vedteken. Benzen skal greia ut vaskehjelp med ekstra mjuke kostar og såper med ekstra mykje skum.';
 if(id==='story:delivery')return 'Du har '+c.delivery.remaining+' kolli att. Neste mottak er '+c.station+'. Stopp der før du lossar.';
 return null;
}
const contextLines={
 'story:rival':['Me tek ein ny runde ein dag.','Avtale! Me møtest ved startstreken.'],
 'story:spa':['Er spa-tenesta allereie open?','Nei, Benzen har fått eit utgreiingspålegg. Tenesta er ikkje etablert.'],
 'story:delivery':['Då følgjer eg ruta til mottaket.','Flott. Følg køyreretninga og stopp ved rett mottak.'],
 station:['Då følgjer eg ruta til mottaket.','Flott. Følg køyreretninga og stopp ved rett mottak.'],
 'context:load':['Eg køyrer mjukt med lasset.','Bra. Ro og oversikt er viktigare enn å spara nokre sekund.'],
 'context:job':['Eg held fram med oppdraget.','Lukke til med resten av turen!'],
 'context:past':['Kjekt at du hugsar meg.','Sjølvsagt. Kjekt å sjå att kjende fjes.'],
 'context:memory':['Kjekt at du hugsar meg.','Sjølvsagt. Kjekt å sjå att kjende fjes.'],
 'context:rumour':['Er dette stadfesta?','Det er meldinga frå Fjordbyen Tidende. Eg veit ikkje meir enn det.'],
 news:['Er dette stadfesta?','Det er meldinga frå Fjordbyen Tidende. Eg veit ikkje meir enn det.'],
 'context:life':['Håpar resten av dagen blir god.','Takk, og det same til deg!']
};
function contextPair(s){return s.contextFocus==='story:elk'?(s.context.elkFriend?['Fint at de ordna opp.','Ja. Eg tek ikkje ned fleire konfirmasjonsbilete utan å spørja.']:['Men Elgopaten finst jo!','Det har du rett i. Eg må få saka retta opp.']):contextLines[s.contextFocus]}
function contextFollow(s){const a=contextPair(s);return a?[option('contextFollow',a[0])]:[]}
export function conversationView(s){
 const all=choices(s),primary=all.filter(c=>/^(branch:|follow$|alternate$|settle$|resume$|contextFollow$)/.test(c.id));
 return {primary,more:all.filter(c=>c.id!=='exit'&&!primary.some(v=>v.id===c.id)),exit:all.find(c=>c.id==='exit')??null};
}

function mark(s,b){const t=topicOf(s);const k=t.id+':'+s.branch+':'+b.kind;if(!s.memory.branches[k]){s.memory.branches[k]=1;if(b.kind==='learn')s.memory.knowledge++;if(b.kind==='joke')s.memory.humour++;s.memory.bond=limit(s.memory.bond+(b.kind==='joke'?2:1),-10,100)}else s.memory.branches[k]++;s.memory.last=t.id;}
export function choose(s,id){
 if(s.ended||!choices(s).some(c=>c.id===id))return false;
 s.serial++;if(id==='exit'){s.ended=true;s.memory.exits++;s.line=endings[s.id]??'Greitt! Me tek resten neste gong. Hils Tanja!';return true}
 s.turns++;const t=topicOf(s);if(id.startsWith('context:')){const reply=contextualReply(s,id);if(!reply)return false;s.usedContext[id.slice(8)]=true;s.line=reply;s.contextFocus=id;s.phase='context';return true}
 if(id.startsWith('branch:')){const i=Number(id.slice(7)),b=t.branches[i];s.branch=i;s.line=b.a;s.phase='answer';mark(s,b);return true}
 if(id==='follow'||id==='alternate'||id==='settle'){const b=t.branches[s.branch];s.line=id==='follow'?b.reply:id==='alternate'?b.alternateReply:'Fint. Då let me det liggja der.';(s.used[t.id]??=[]).push(s.branch);s.memory.topics[t.id]=(s.memory.topics[t.id]||0)+1;s.memory.last=t.id;s.phase='followed';return true}
 if(id==='resume'){s.branch=null;s.contextFocus=null;s.phase='opening';s.line=topicOf(s).opening;return true}
 if(id==='contextFollow'){s.line=contextPair(s)[1];s.contextFocus=null;s.phase='context';return true}
 if(id.startsWith('story:')){const reply=storyContextReply(s,id);if(!reply)return false;s.usedContext[id.slice(6)]=true;s.line=reply;s.contextFocus=id;s.phase='context';return true}
 if(id.startsWith('topic:')){s.topic=Number(id.slice(6));s.branch=null;s.phase='opening';s.line=topicOf(s).opening;s.contextFocus=null;return true}
 if(id==='news'){s.newsRead=true;s.line='Siste melding frå Fjordbyen Tidende: '+s.context.news;s.contextFocus='news';s.phase='context';return true}
 if(id==='station'){s.stationRead=true;s.line='Neste mottak på runden din er '+s.context.station+'. Følg den merkte køyreretninga.';s.contextFocus='station';s.phase='context';return true}
 return false;
}
export function statistics(){const topics=Object.values(conversations).flat();return {characters:Object.keys(conversations).length,topics:topics.length,branches:topics.reduce((sum,t)=>sum+t.branches.length,0),profiles:Object.keys(profiles).length,authoredLines:topics.reduce((sum,t)=>sum+1+t.branches.reduce((n,b)=>n+4+(b.alternate?2:0),0),0)+Object.keys(profiles).length*2,pairedResponses:topics.length*6}}
