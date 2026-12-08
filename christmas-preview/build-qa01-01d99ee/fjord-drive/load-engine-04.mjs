import {library,challengeDefs} from './load-library-03.mjs';
// LOAD MASTER: separate metric static engineering puzzle. Game assumptions, not road approval.
export const spec=Object.freeze({w:1.5,l:2,h:.60,tare:145,payload:750,axle:1.94,front: .94,emptyBall:20,ballMax:75,ballMin:5,gateMass:8,sideMax:.12});
const item=(id,name,kg,w,l,h,kind,secure='strap')=>({id,name,kg,w,l,h,kind,secure});
const originalMissions=[
{id:'garden',name:'Hagearbeid på høggir',brief:'Kvist-Kari har klipt hekken. Sorter og sikre alle sekkane.',items:[item('soil','Jordsekk',40,.40,.55,.24,'soil'),item('twig','Kvistsekk',25,.48,.65,.65,'twig','net'),item('leaves','Lauvsekk',18,.45,.56,.45,'leaves','net'),item('soil2','Jordsekk 2',40,.40,.55,.24,'soil')]},
{id:'move',name:'Sofa på avvegar',brief:'Sladre-Sissel har ein stol, ei kommode og flyttekassar.',items:[item('chair','Lenestol',35,.72,.78,.83,'chair'),item('dresser','Kommode',65,.54,.76,.67,'dresser'),item('box1','Flyttekasse',18,.38,.42,.35,'box'),item('box2','Flyttekasse 2',22,.38,.42,.35,'box')]},
{id:'stone',name:'Stein, saks, last',brief:'Container-Arne har tung last. Vekta er viktigare enn volumet.',items:[item('stone1','Steinkasse A',180,.48,.62,.40,'stone'),item('stone2','Steinkasse B',180,.48,.62,.40,'stone'),item('stone3','Steinkasse C',120,.48,.62,.35,'stone'),item('sand','Sandsekk',75,.43,.53,.25,'soil')]},
{id:'office',name:'Referatet til referatet',brief:'Kontor-Knut har arkiv og utstyr til rådhuset.',items:[item('cabinet','Arkivskap',82,.48,.70,.88,'dresser'),item('paper1','Papirkasse A',30,.42,.50,.40,'box'),item('paper2','Papirkasse B',30,.42,.50,.40,'box'),item('paper3','Papirkasse C',25,.42,.50,.40,'box'),item('chair','Kontorstol',18,.48,.50,.68,'chair')]},
{id:'mixed',name:'BIR-ekspressen',brief:'Blanda last, fleire avfallstypar. Tunge ting lågt, lette ting sikra.',items:[item('stone','Steinkasse',190,.50,.64,.42,'stone'),item('wood','Vedkasse',70,.46,.62,.45,'wood'),item('twig','Kvistsekk',22,.43,.56,.65,'twig','net'),item('box','Pappkasse',12,.40,.55,.48,'box','net'),item('soil','Jordsekk',45,.42,.52,.25,'soil')]},
{id:'overload',name:'Eit lass for mykje',brief:'Ikkje alt får vera med. Vel eit trygt lass med minst 600 kg. Resten må takast på neste tur.',minLoad:600,items:[item('stone1','Steinkasse A',250,.48,.65,.40,'stone'),item('stone2','Steinkasse B',250,.48,.65,.40,'stone'),item('stone3','Steinkasse C',250,.48,.65,.40,'stone'),item('sand','Sandsekk',95,.43,.53,.25,'soil')]}
];
export const missions=[{id:'free',name:'Fri lasting · Bossbibliotek',brief:'Vel fritt frå biblioteket. Ingen tidsfrist.',free:true,items:[]},...originalMissions.map((m,i)=>({...m,seconds:[100,115,125,115,100,135][i]})),...challengeDefs.map(([id,name,brief,seconds,ids])=>({id,name,brief,seconds,items:ids.map((id,i)=>({...library.find(o=>o.id===id),id:id+'-'+i}))}))];
export const catalog=library;
const instance=o=>({...o,x:0,z:0,rot:0,loaded:false,secured:false,long:false});
export function makeGame(id='free'){const mission=missions.find(m=>m.id===id)??missions[0];return {mission,items:mission.items.map(instance),net:false,gate:{position:'closed',left:true,right:true},done:false,attempts:0,selected:null,elapsed:0,started:false,expired:false,serial:0,message:mission.free?'Opne bossbiblioteket og vel last.':'Trykk Start når du er klar.'}}
export function addItem(s,id){if(!s.mission.free||s.done||s.items.length>=40)return false;const o=library.find(o=>o.id===id);if(!o)return false;const q=instance({...o,id:o.id+'#'+(++s.serial)});s.items.push(q);s.selected=q.id;s.message=q.name+' er klar til lasting.';return true}
export function discard(s,id){if(!s.mission.free||s.done)return false;const o=s.items.find(o=>o.id===id);if(!o||o.loaded)return false;s.items=s.items.filter(q=>q!==o);if(s.selected===id)s.selected=null;return true}
export function start(s){if(s.done||s.started||s.mission.free)return false;s.started=true;s.message='Last, balanser og sikre før tida går ut.';return true}
export function tick(s,dt){if(!s.started||s.done||!Number.isFinite(dt)||dt<=0)return false;s.elapsed+=dt;if(s.elapsed>=s.mission.seconds){s.elapsed=s.mission.seconds;s.done=true;s.expired=true;s.message='Tida er ute. Prøv oppdraget på nytt.';return true}return false}
export function active(s){return !s.done&&(s.mission.free||s.started)}

export function dims(o,rot=o.rot){return rot%180===0?[o.w,o.l]:[o.l,o.w]}
export function canPlace(s,o,x,z,rot=o.rot){if(!Number.isFinite(x)||!Number.isFinite(z)||![0,90].includes(rot))return false;const [w,l]=dims(o,rot);if(Math.abs(x)+w/2>spec.w/2+1e-8||z-l/2<0-1e-8||z+l/2>spec.l+1e-8)return false;return !s.items.some(q=>q!==o&&q.loaded&&Math.abs(q.x-x)<(dims(q)[0]+w)/2-.00001&&Math.abs(q.z-z)<(dims(q)[1]+l)/2-.00001)}
export function place(s,id,x,z,rot){const o=s.items.find(i=>i.id===id);if(!o||!active(s))return false;rot=rot??o.rot;if(!canPlace(s,o,x,z,rot)){s.message='Plassen er blokkert, eller lasta går utanfor karmane.';s.attempts++;return false}Object.assign(o,{x,z,rot,loaded:true,secured:false,long:false});s.net=false;s.selected=id;s.message=o.name+' er plassert. Kontroller balanse og sikring.';return true}
export function remove(s,id){const o=s.items.find(i=>i.id===id);if(!o||!active(s))return false;o.loaded=false;o.secured=false;o.long=false;s.net=false;s.message=o.name+' er sett av.';return true}
export function rotate(s,id){const o=s.items.find(i=>i.id===id);if(!o||s.done)return false;const r=o.rot===0?90:0;if(o.loaded)return place(s,id,o.x,o.z,r);o.rot=r;return true}
export function secure(s,id){const o=s.items.find(i=>i.id===id);if(!o?.loaded||false||!active(s))return false;o.secured=!o.secured;s.message=o.secured?'Stropp festa på '+o.name+'.':'Stropp løyst.';return true}
export function toggleNet(s){if(!active(s)||!s.items.some(o=>o.loaded&&o.secure==='net'))return false;s.net=!s.net;s.message=s.net?'Lastenettet er festa.':'Lastenettet er løyst.';return true}
export function metrics(s){const a=s.items.filter(o=>o.loaded),load=a.reduce((n,o)=>n+o.kg,0),mass=spec.tare+load-(s.gate.position==='removed'?spec.gateMass:0);const removed=s.gate.position==='removed',gateMass=removed?spec.gateMass:0;const ball=spec.emptyBall+gateMass*(2.94-spec.axle)/spec.axle+a.reduce((n,o)=>n+o.kg*(spec.axle-spec.front-o.z)/spec.axle,0),side=a.reduce((n,o)=>n+o.kg*o.x,0)/Math.max(1,mass),cgHeight=(spec.tare*.4+a.reduce((n,o)=>n+o.kg*(.56+o.h/2),0))/mass;const axle=mass-ball;const missing=a.filter(o=>!restraint(s,o).ok);const high=a.filter(o=>o.h>spec.h);return {load,mass,ball,side,cgHeight,axle,missing:missing.map(o=>o.name),high:high.map(o=>o.name),count:a.length}}
export function issues(s){const m=metrics(s),a=[];if(m.load>spec.payload)a.push('Overlast: '+Math.round(m.load-spec.payload)+' kg for mykje.');if(!s.mission.free&&m.count===0)a.push('Lasteplanet er tomt.');if(s.gate.position==='open')a.push('Lukk bakluka eller ta henne av før avreise.');if(s.gate.position==='closed'&&(!s.gate.left||!s.gate.right))a.push('Lås begge baklukelåsane.');if(!s.mission.free&&(s.mission.minLoad?m.load<s.mission.minLoad:m.count!==s.items.length))a.push(s.mission.minLoad?'Oppdraget krev minst '+s.mission.minLoad+' kg.':'Alle gjenstandane skal vera med.');if(m.ball<minBall(m.mass))a.push('For lågt kuletrykk. Flytt tung last framover.');if(m.ball>spec.ballMax)a.push('For høgt kuletrykk. Flytt last mot akslingen.');if(Math.abs(m.side)>spec.sideMax)a.push('Skeiv lastfordeling. Flytt last mot midten.');if(m.missing.length){const o=s.items.find(o=>o.loaded&&!restraint(s,o).ok),r=restraint(s,o);a.push(o.name+': '+r.reason)}return a}
export function finish(s){if(!active(s))return false;const a=issues(s);if(a.length){s.message=a[0];s.attempts++;return false}s.done=true;s.message='Tanja er klar!';const m=metrics(s);return {score:Math.max(0,Math.round(1000-s.attempts*15-Math.abs(m.ball-Math.min(50,Math.max(20,m.mass*.07)))*3-Math.abs(m.side)*500+(s.mission.free?0:Math.max(0,s.mission.seconds-s.elapsed)*2))),elapsed:s.elapsed,...m}}

// Illustrative directional force balance in kgf-equivalent, not certified lashing calculations.
export function restraint(s,o){const slick=['washer','dryer','dishwasher','fridge','freezer','stove','microwave','appliance','metal','barrel','window','toilet','sink','pipe','slab'].includes(o.kind),mu=slick?.18:['tyre','bag','soil','leaves'].includes(o.kind)?.4:.28;
 const friction=mu*(o.kg+(o.secured?70:0)),direct=o.long?350:0,side=o.secured?180:0;
 const netNeeded=o.secure==='net',netOK=!netNeeded||s.net,netForce=s.net&&netNeeded?Math.min(35,Math.max(0,120/Math.max(1,s.items.filter(q=>q.loaded&&q.secure==='net').length))):0;
 const soft=['soil','leaves','bag','twig','branches'].includes(o.kind),rearSupport=soft&&o.h<=spec.h&&o.kg<=40&&s.gate.position==='closed'&&s.gate.left&&s.gate.right&&spec.l-o.z-dims(o)[1]/2<=.03?o.kg*.5:0;
 const forward=friction+direct+netForce,back=friction+direct+netForce+rearSupport,lateral=friction+side+direct*.35+netForce;
 const ok=netOK&&forward>=o.kg&&back>=o.kg*.5&&lateral>=o.kg*.5;
 return {ok,forward,back,lateral,rearSupport,need:[o.kg,o.kg*.5,o.kg*.5],reason:!netOK?'Fest nett over laus last.':forward<o.kg?'Kan gli framover – legg til langsgåande sikring.':back<o.kg*.5?'Kan gli bakover – legg til langsgåande sikring.':lateral<o.kg*.5?'Kan gli sidevegs – legg til tverrsurring.':'Retningsprøva er godkjend i spelet.'}}
export function longitudinal(s,id){const o=s.items.find(q=>q.id===id);if(!o?.loaded||!active(s))return false;o.long=!o.long;s.message=o.long?'Langsgåande sikring festa.':'Langsgåande sikring løyst.';return true}

export const minBall=mass=>Math.max(5,Math.min(25,mass*.04));
export function gateAction(s,action){
 if(!active(s))return false;const g=s.gate;
 if(s.net){s.message='Løys nettet før du flyttar bakluka.';return false}
 if(action==='left'||action==='right'){if(g.position!=='closed'){s.message='Lukka bakluka før du brukar låsane.';return false}g[action]=!g[action];s.message=g[action]?'Låsen er festa.':'Låsen er opna.';return true}
 if(action==='lower'&&g.position==='closed'){if(g.left||g.right){s.message='Opne begge låsane først.';return false}g.position='open';s.message='Bakluka er nedfelt. Ikkje bruk henne som lasterampe.';return true}
 if(action==='remove'&&g.position==='open'){g.position='removed';s.message='Bakluka er teken av og sett på bakken.';return true}
 if(action==='mount'&&g.position==='removed'){g.position='open';g.left=g.right=false;s.message='Bakluka er sett tilbake på hengslene.';return true}
 if(action==='raise'&&g.position==='open'){g.position='closed';s.message='Bakluka er lukka. Fest begge låsane.';return true}
 return false
}
