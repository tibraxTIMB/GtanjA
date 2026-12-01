import {profiles,contextChoices,contextualReply,greeting} from './folk-life-238.mjs';
import {conversations} from './dialogue-data-33.mjs';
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
function available(s){return topicOf(s).branches.map((b,i)=>({b,i})).filter(({i})=>!used(s).includes(i))}
function option(id,label){return {id,label}}
export function choices(s){
 if(s.ended)return [];
 const t=topicOf(s);let a=[];
 if(s.phase==='answer'){const b=t.branches[s.branch];a.push(option('follow',b.follow));}
 else if(s.phase==='opening'||s.phase==='followed'){a.push(...available(s).map(({b,i})=>option('branch:'+i,b.q)))}
 if(s.phase!=='opening'&&s.phase!=='answer'||(s.phase==='opening'&&a.length===0)){
   for(const [i,v] of s.topics.entries())if(i!==s.topic&&(s.used[v.id]?.length??0)<v.branches.length)a.push(option('topic:'+i,'Byt emne: '+v.id.toLowerCase()));
   if(s.context.news&&!s.newsRead)a.push(option('news','Kva skjer i Fjordbyen akkurat no?'));
   if(s.context.station&&!s.stationRead)a.push(option('station','Kvar skal eg levera neste lass?'));
 }
 return [...a,...(s.phase==='answer'?[]:contextChoices(s)),option('exit',EXIT)];
}
function mark(s,b){const t=topicOf(s);const k=t.id+':'+b.kind;if(!s.memory.branches[k]){s.memory.branches[k]=1;if(b.kind==='learn')s.memory.knowledge++;if(b.kind==='joke')s.memory.humour++;s.memory.bond=limit(s.memory.bond+(b.kind==='joke'?2:1),-10,100)}else s.memory.branches[k]++;s.memory.last=t.id;}
export function choose(s,id){
 if(s.ended||!choices(s).some(c=>c.id===id))return false;
 s.serial++;if(id==='exit'){s.ended=true;s.memory.exits++;s.line=endings[s.id]??'Greitt! Me tek resten neste gong. God tur til BIR!';return true}
 s.turns++;const t=topicOf(s);if(id.startsWith('context:')){const reply=contextualReply(s,id);if(!reply)return false;s.usedContext[id.slice(8)]=true;s.line=reply;return true}
 if(id.startsWith('branch:')){const i=Number(id.slice(7)),b=t.branches[i];s.branch=i;s.line=b.a;s.phase='answer';mark(s,b);return true}
 if(id==='follow'){const b=t.branches[s.branch];s.line=b.reply;(s.used[t.id]??=[]).push(s.branch);s.memory.topics[t.id]=(s.memory.topics[t.id]||0)+1;s.memory.last=t.id;s.phase='followed';return true}
 if(id.startsWith('topic:')){s.topic=Number(id.slice(6));s.branch=null;s.phase='opening';s.line='Når du spør om '+topicOf(s).id.toLowerCase()+': '+topicOf(s).opening;return true}
 if(id==='news'){s.newsRead=true;s.line='Siste melding frå Fjordbyen Tidende: '+s.context.news;s.phase='followed';return true}
 if(id==='station'){s.stationRead=true;s.line='Neste mottak på runden din er '+s.context.station+'. Følg den merkte køyreretninga.';s.phase='followed';return true}
 return false;
}
export function statistics(){const topics=Object.values(conversations).flat();return {characters:Object.keys(conversations).length,topics:topics.length,branches:topics.reduce((sum,t)=>sum+t.branches.length,0),profiles:Object.keys(profiles).length,authoredLines:topics.reduce((sum,t)=>sum+1+t.branches.length*4,0)+Object.keys(profiles).length*2,pairedResponses:topics.length*6}}
