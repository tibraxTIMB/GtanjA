import * as E from './hitch-engine-14.mjs';
// Local, deterministic scenarios. Time targets affect medals, never mechanical safety.
export const missions=[
{id:'free',name:'Fri verkstad',group:'Øving',kind:'free',level:0,brief:'Øv utan tidspress. Kopla til og frå så ofte du vil.'},
{id:'school',name:'Første tur til BIR',group:'Øving',kind:'couple',level:0,goal:150,brief:'Tanja er klar for sin første tur. Hald hovudet kaldt.'},
{id:'precise',name:'Millimetermeister',group:'Kopling',kind:'couple',level:1,goal:160,brief:'Presisjon før prestisje. Kontroller alle lys.'},
{id:'night',name:'Kald novemberkveld',group:'Kopling',kind:'couple',level:2,goal:170,night:true,brief:'Mørkt i garasjen. Ein lyskrins kan vera vrang.'},
{id:'coffee',name:'Kaffien blir kald',group:'Kopling',kind:'couple',level:0,goal:100,brief:'Vaffel-Vigdis ventar. Ingen snarvegar i mekanikken.'},
{id:'gunnar',name:'Gunnar si utfordring',group:'Kopling',kind:'couple',level:1,goal:120,offset:22,height:35,fault:null,brief:'Gunnar Gaupen meiner dette er lett. Vis han.'},
{id:'tommy',name:'Tommy sitt mysterium',group:'Kopling',kind:'couple',level:1,goal:140,offset:-24,height:-26,fault:'tailL',brief:'Tommy Tysse har lånt utstyr. Sjekk lysa ekstra godt.'},
{id:'trine',name:'Trine sin presisjonsduell',group:'Kopling',kind:'couple',level:2,goal:145,offset:26,height:45,fault:'brake',brief:'Trine Tredal tek tida. Gjer det skikkeleg.'},
{id:'electric',name:'Lysmeister',group:'Delprøver',kind:'electric',level:1,goal:45,fault:'ground',brief:'Tanja er mekanisk kopla. Finn den elektriske feilen.'},
{id:'blink',name:'Blinklysmysteriet',group:'Delprøver',kind:'electric',level:0,goal:40,fault:'right',brief:'Ein vrang lyskrins. Finn han og kontroller på nytt.'},
{id:'park',name:'God natt, Tanja',group:'Delprøver',kind:'release',level:0,goal:105,brief:'Kopla frå og parker Tanja 30 cm frå bilen.'},
{id:'return',name:'Heile runden',group:'Meisterprøver',kind:'roundtrip',level:0,goal:240,brief:'Kopla til, kontroller lysa og kopla frå att.'},
{id:'boss',name:'Bosmeister-duellen',group:'Meisterprøver',kind:'roundtrip',level:2,goal:270,night:true,offset:-26,height:40,fault:'tailR',brief:'Heile prosessen i mørket. Ingen snarvegar.'},
{id:'surprise',name:'Verkstadsroulette',group:'Meisterprøver',kind:'couple',level:1,goal:155,random:true,brief:'Ny kombinasjon av høgd, sideforskyving og lysfeil kvar runde.'}
];
export function makeMission(id,seed=1){const m=missions.find(x=>x.id===id)??missions[0];let n=seed>>>0;const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);const base=E.levels[m.level],faults=[null,'ground','left','right','tail','tailL','tailR','brake'];
 const l={...base,start:[m.offset??0,-300,m.height??base.start[2]],fault:Object.prototype.hasOwnProperty.call(m,'fault')?m.fault:base.fault};if(m.random){l.start=[Math.round((rnd()-.5)*56),-300,Math.round((rnd()-.5)*82)];l.fault=faults[Math.floor(rnd()*faults.length)];}
 const s=E.newGame(l);if(m.kind==='electric'||m.kind==='release'){Object.assign(s,{approached:true,wire:1,latched:true,liftTest:true,retract:1,wheel:1,clamp:1,x:0,z:0,h:430,preload:0,message:'Tanja er mekanisk kopla. Opne loket og kontroller straumen.'});}
 if(m.kind==='release'){Object.assign(s,{locked:true,insert:1,lid:1,angle:90,fault:null,tested:E.required(s).map(x=>x[0]),done:true});E.beginRelease(s)}
 return {m,s,seed:seed>>>0};
}
export function outcome(m,s){if(!s.done||m.kind==='roundtrip'&&!s.release||m.kind==='release'&&!s.release)return null;if(m.kind==='free')return {seconds:s.time,errors:s.errors,blocks:s.blockedCount,medal:'Øvd',score:null};const seconds=s.time,errors=s.errors,blocks=s.blockedCount,goal=m.goal;
 const medal=errors===0&&blocks<=2&&seconds<=goal?'Gull':errors<=2&&seconds<=goal*1.5?'Sølv':'Bronse';const score=Math.max(0,Math.round(1000-errors*55-blocks*12-Math.max(0,seconds-goal*.5)*1.5));return {seconds,errors,blocks,medal,score}}
const rank={Bronse:1,Sølv:2,Gull:3};
export function bestOf(old,next){if(!next||!Number.isFinite(next.score))return old??null;if(!old||!Number.isFinite(old.score)||!Number.isFinite(old.seconds)||!(old.medal in rank))return next;return (rank[next.medal]??0)>(rank[old.medal]??0)||next.medal===old.medal&&(next.score>old.score||next.score===old.score&&next.seconds<old.seconds)?next:old}
