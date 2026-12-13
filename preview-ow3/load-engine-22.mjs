import {cargoBed} from './cargo-bed-85.mjs';
import {library,challengeDefs} from './load-library-18.mjs';
import {massProperties,reactions,evaluateEnvelope} from './load-dynamics-17.mjs';
// LOAD MASTER: separate metric static engineering puzzle. Game assumptions, not road approval.
export const spec=Object.freeze({w:cargoBed.width,l:cargoBed.length,h:cargoBed.wall,tare:145,payload:750,axle:cargoBed.axleFromBall,front: .94,emptyBall:20,ballMax:75,ballMin:5,gateMass:8,sideMax:.12});
// B07: fictional removable 40 cm mesh extension kit. All masses are game assumptions.
export const extensionSpec=Object.freeze({height:cargoBed.extension,panels:Object.freeze({left:Object.freeze({kg:8,x:-.762,z:1}),right:Object.freeze({kg:8,x:.762,z:1}),front:Object.freeze({kg:6,x:0,z:0}),rear:Object.freeze({kg:6,x:0,z:2})})});
export const newExtensions=()=>Object.fromEntries(Object.keys(extensionSpec.panels).map(k=>[k,{mounted:false,a:false,b:false}]));
export function extensionInfo(s){const mounted=Object.entries(s.extensions??{}).filter(([k,p])=>p.mounted&&extensionSpec.panels[k]);const mass=mounted.reduce((n,[k])=>n+extensionSpec.panels[k].kg,0);const moment=mounted.reduce((n,[k])=>n+extensionSpec.panels[k].kg*(spec.axle-spec.front-extensionSpec.panels[k].z)*9.81,0);const lateral=mounted.reduce((n,[k])=>n+extensionSpec.panels[k].kg*extensionSpec.panels[k].x,0);const complete=mounted.length===4&&mounted.every(([,p])=>p.a&&p.b),unlocked=mounted.some(([,p])=>!p.a||!p.b);return {mass,moment,lateral,complete,unlocked,count:mounted.length,height:spec.h+(complete?extensionSpec.height:0),volume:spec.w*spec.l*(spec.h+(complete?extensionSpec.height:0))}}
export function payloadLimit(s){return spec.payload-extensionInfo(s).mass}
export function enclosureClosed(s){const g=s.gate,ext=extensionInfo(s);return g.position==='closed'&&g.left&&g.right&&(ext.count===0||ext.complete)}
export function wallHeight(s){return enclosureClosed(s)?extensionInfo(s).height:spec.h}
export function extensionAction(s,key,action){const p=s.extensions?.[key],cfg=extensionSpec.panels[key];if(!active(s)||!p||!cfg)return false;
 const reject=m=>{s.message=m;return false};
 if(s.net)return reject('Løys nettet før du endrar karmane.');
 if(s.items.some(o=>o.loaded&&(o.y??0)+effectiveHeight(o)>spec.h+1e-7))return reject('Ta av last over grunnkarmen før du endrar karmsettet.');
 if(action==='mount'&&!p.mounted){if(key==='rear'&&(s.gate.position!=='closed'||!s.gate.left||!s.gate.right||rearOverhang(s)>1e-7))return reject('Lukk og lås bakluka før bakre forhøging.');Object.assign(p,{mounted:true,a:false,b:false});s.message='Karm montert. Fest begge låsane.';return true}
 if(!p.mounted)return reject('Monter karmen først.');
 if(action==='a'||action==='b'){p[action]=!p[action];s.message=p[action]?'Karmlåsen er festa.':'Karmlåsen er opna.';return true}
 if(action==='remove'){if(p.a||p.b)return reject('Opne begge karmlåsane først.');Object.assign(p,{mounted:false,a:false,b:false});s.message='Karmforhøging teken av.';return true}
 return false
}

// Static longitudinal equilibrium, educational game model.
export const longLimits=Object.freeze({edgeMargin:.15,anchorSpacing:.35,frontSnap:.18,extraPointsPerMetre:120,markAfter:1,g:9.81,maxHoldN:1000,totalHoldN:1800});
export function longGeometry(o,x=o.x,z=o.z,rot=o.rot){
 const [w,l]=dims(o,rot),start=z-l/2,end=z+l/2,inside=Math.max(0,Math.min(spec.l,end)-Math.max(0,start)),over=Math.max(0,end-spec.l);
 const rearMoment=o.kg*longLimits.g*(z-spec.l),axleMoment=o.kg*longLimits.g*(spec.axle-spec.front-z),holdArm=Math.max(0,spec.l-(Math.max(0,start)+longLimits.edgeMargin)),anchorSpan=Math.max(0,inside-2*longLimits.edgeMargin),anchorOK=anchorSpan>=longLimits.anchorSpacing-1e-7,holdN=over>1e-7?(holdArm>1e-7?Math.max(0,rearMoment)/holdArm:Infinity):0,minimumOver=Math.max(0,l-spec.l),extraOver=Math.max(0,over-minimumOver);
 return {w,l,start,end,inside,over,minimumOver,extraOver,anchorSpan,anchorOK,rearMoment,axleMoment,holdArm,holdN,mark:over>longLimits.markAfter+1e-7};
}
export function longFit(s,o,x,z,rot){const q=longGeometry(o,x,z,rot);return q.over<=1e-7||!!o.longCargo&&rot===0&&s.gate.position!=='closed'&&q.anchorOK}
// Calibrate empty closed trailer to existing 145 kg tare and 20 kg ball load.
export function trailerMassParts(s,cargo=s.items.filter(o=>o.loaded)){
 const g=spec.gateMass,k=spec.tare-g,gz=spec.front+spec.l,gy=.5625+spec.h/2;
 const bz=(spec.tare*spec.axle*(1-spec.emptyBall/spec.tare)-g*gz)/k,by=(spec.tare*.4-g*gy)/k;
 const parts=[{id:'chassis',kg:k,x:0,y:by,z:bz,w:1.59,h:.55,l:2.7}];
 if(s.gate.position!=='removed'){const open=s.gate.position==='open';parts.push({id:'tailgate',kg:g,x:0,y:open?.5625:gy,z:gz+(open?spec.h/2:0),w:1.50,h:open?.035:spec.h,l:open?spec.h:.035})}
 for(const [key,p] of Object.entries(s.extensions??{})){const c=extensionSpec.panels[key],side=key==='left'||key==='right';if(p.mounted&&c)parts.push({id:'extension-'+key,kg:c.kg,x:c.x,y:.5625+spec.h+extensionSpec.height/2,z:spec.front+c.z,w:side?.035:spec.w,h:extensionSpec.height,l:side?spec.l:.035})}
 for(const o of cargo){const [w,l]=dims(o),h=effectiveHeight(o);parts.push({id:o.id,kg:o.kg,x:o.x,y:.5625+(o.y??0)+h/2,z:spec.front+o.z,w,l,h})}return parts
}
export function massState(s){return massProperties(trailerMassParts(s),spec.axle)}
export function stability(s,acc={forward:0,right:0}){const p=massState(s);return {...p,reaction:reactions(p,acc),envelope:evaluateEnvelope(p)}}
export function drivingProfile(s){if(!s.done||s.expired||issues(s).length)return null;const m=massState(s);return {schema:'gtanja.load.v1',approved:true,mission:s.mission.id,massProperties:m,envelope:evaluateEnvelope(m),equipment:{groupRig:groupRoutes(s).map(r=>({type:r.type,a:r.a,b:r.b,points:r.points.map(p=>({x:p.x,y:p.y,z:p.z}))})),gate:{...s.gate},extensions:Object.fromEntries(Object.entries(s.extensions).map(([k,v])=>[k,{...v}])),net:s.net,marked:s.marked,markers:s.marked?markingTargets(s).map(o=>({x:o.x,y:(o.y??0)+effectiveHeight(o)*.5,z:longGeometry(o).end+.012})):[]},cargo:s.items.filter(o=>o.loaded).map(o=>({id:o.id,name:o.name,kind:o.kind,kg:o.kg,x:o.x,z:spec.front+o.z,y:.5625+(o.y??0),w:o.w,l:o.l,h:effectiveHeight(o),baseH:o.h,pose:o.pose??'upright',shapeW:o.shapeW??o.w,shapeH:o.shapeH??o.h,shapeL:o.shapeL??o.l,units:o.units??1,sort:o.sort??null,rot:o.rot,secured:!!o.secured,long:!!o.long,supports:[...parentsOf(o)],routes:routesFor(o).map(r=>({type:r.type,a:r.a,b:r.b,points:r.points.map(p=>({x:p.x,y:p.y,z:p.z}))}))}))}}

export function projectedBalance(s,o=null,x=o?.x,z=o?.z,rot=o?.rot){
 const a=s.items.filter(q=>q.loaded&&q.id!==o?.id);if(o)a.push({...o,x,z,rot,loaded:true});const gateMass=s.gate.position==='removed'?spec.gateMass:0;
 const p=massProperties(trailerMassParts(s,a),spec.axle),mass=p.mass,ball=p.ball,side=p.cg.x,moment=(ball-spec.emptyBall)*longLimits.g*spec.axle;
 const ext=a.map(q=>({id:q.id,...longGeometry(q)})).filter(q=>q.over>1e-7);return {mass,ball,side,moment,axle:mass-ball,over:Math.max(0,...ext.map(q=>q.over)),holdN:ext.reduce((n,q)=>n+q.holdN,0),extended:ext,markCount:ext.filter(q=>q.mark).length,extraOver:ext.reduce((n,q)=>n+q.extraOver,0),overPenalty:Math.round(ext.reduce((n,q)=>n+q.extraOver,0)*longLimits.extraPointsPerMetre)};
}
export function markingTargets(s){return s.items.filter(o=>o.loaded&&longGeometry(o).mark)}
export function longReport(s){const p=projectedBalance(s);return {...p,holdOK:p.holdN<=longLimits.totalHoldN+1e-7&&p.extended.every(q=>q.anchorOK&&q.holdN<=longLimits.maxHoldN+1e-7),marked:!p.markCount||!!s.marked}}

const item=(id,name,kg,w,l,h,kind,secure='strap')=>({id,name,kg,w,l,h,kind,secure});
const originalMissions=[
{id:'ombruk',name:'BIR-Berit · Ombrukslasset',brief:'Hent dei tre ombrukskassane. Pakk og sikre før turen til BIR.',items:[item('ombruk-a','Ombrukskasse A',25,.50,.65,.35,'box'),item('ombruk-b','Ombrukskasse B',25,.50,.65,.35,'box'),item('ombruk-c','Ombrukskasse C',25,.50,.65,.35,'box')]},
{id:'garden',name:'Hagearbeid på høggir',brief:'Kvist-Kari har klipt hekken. Sorter og sikre alle sekkane.',items:[item('soil','Jordsekk',40,.40,.55,.24,'soil'),item('twig','Kvistbunt',25,.48,.65,.65,'branches','net'),item('leaves','Lauvsekk',18,.45,.56,.45,'leaves','net'),item('soil2','Jordsekk 2',40,.40,.55,.24,'soil')]},
{id:'move',name:'Sofa på avvegar',brief:'Sladre-Sissel har ein stol, ei kommode og flyttekassar.',items:[item('chair','Lenestol',35,.72,.78,.83,'chair'),item('dresser','Kommode',65,.54,.76,.67,'dresser'),item('box1','Flyttekasse',18,.38,.42,.35,'box'),item('box2','Flyttekasse 2',22,.38,.42,.35,'box')]},
{id:'stone',name:'Stein, saks, last',brief:'Container-Arne har tung last. Vekta er viktigare enn volumet.',items:[item('stone1','Steinkasse A',180,.48,.62,.40,'stone'),item('stone2','Steinkasse B',180,.48,.62,.40,'stone'),item('stone3','Steinkasse C',120,.48,.62,.35,'stone'),item('sand','Sandsekk',75,.43,.53,.25,'soil')]},
{id:'office',name:'Referatet til referatet',brief:'Kontor-Knut har arkiv og utstyr til rådhuset.',items:[item('cabinet','Arkivskap',82,.48,.70,.88,'dresser'),item('paper1','Papirkasse A',30,.42,.50,.40,'box'),item('paper2','Papirkasse B',30,.42,.50,.40,'box'),item('paper3','Papirkasse C',25,.42,.50,.40,'box'),item('chair','Kontorstol',18,.48,.50,.68,'chair')]},
{id:'mixed',name:'BIR-ekspressen',brief:'Blanda last, fleire avfallstypar. Tunge ting lågt, lette ting sikra.',items:[item('stone','Steinkasse',190,.50,.64,.42,'stone'),item('wood','Vedkasse',70,.46,.62,.45,'wood'),item('twig','Kvistbunt',22,.43,.56,.65,'branches','net'),item('box','Pappkasse',12,.40,.55,.48,'box','net'),item('soil','Jordsekk',45,.42,.52,.25,'soil')]},
{id:'overload',name:'Eit lass for mykje',brief:'Ikkje alt får vera med. Vel eit trygt lass med minst 600 kg. Resten må takast på neste tur.',minLoad:600,items:[item('stone1','Steinkasse A',250,.48,.65,.40,'stone'),item('stone2','Steinkasse B',250,.48,.65,.40,'stone'),item('stone3','Steinkasse C',250,.48,.65,.40,'stone'),item('sand','Sandsekk',95,.43,.53,.25,'soil')]}
];

const piece=(id,name,kg,w,l,h,kind,secure='strap')=>({id,name,kg,w,l,h,kind,secure});
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const pick=(id,i)=>({...library.find(o=>o.id===id),id:id+'-mini-'+i});
export const miniModes=[
{id:'hagebonanza',name:'Hagebonanza',brief:'24 sekkar. Monter karmsett, pakk i to lag og dekk heile lasset.',seconds:300,mini:true,requireNet:true,requireExtension:true,items:repeat(24,i=>piece('leaves-mini-'+i,'Lauvsekk '+(i+1),6,.50,.50,.42,'leaves','net'))},
{id:'tanjatetris',name:'TanjaTetris',brief:'Sju kolli, tett golvpuslespel og topplast. Ingen plasseringshjelp.',seconds:240,mini:true,noAssist:true,minFloor:2.99,maxHeight:.60,items:[piece('pallet-mini-0','Palle med breie bord',42,.90,1.20,.26,'boards'),piece('box-mini-1','Lang smal kasse',28,.60,1.20,.26,'box'),piece('brick-mini-2','Låg steinpakke',30,.60,.80,.26,'brick'),piece('planks-mini-3','Kort plankepakke',42,.90,.80,.26,'boards'),piece('box-mini-4','Flat kasse A',12,.44,.58,.22,'box'),piece('box-mini-5','Flat kasse B',12,.44,.58,.22,'box'),piece('box-mini-6','Flat kasse C',12,.44,.58,.22,'box')]},
{id:'perfekt750',name:'Perfekt750',brief:'Nøyaktig 750 kg. 35–60 kg på kula, jamn sidebalanse, fire krokar.',seconds:240,mini:true,minLoad:750,targetMass:750,ballRange:[35,60],maxSide:.035,items:repeat(6,i=>piece('stone-mini-'+i,'Steinpakke '+(i+1),125,.50,.94,.30,'stone'))},
{id:'kaoskontoret',name:'Kaoskontoret',brief:'Møtereferat, sjefens ego og kommunal kunst. Alt skal med.',seconds:220,mini:true,items:[piece('minutes-mini-0','Møtereferat frå 1998',28,.5,.65,.35,'box'),piece('ego-mini-1','Sjefens ego',3,.5,.65,.35,'bag'),piece('fakeboss-mini-2','Den falske sjefen',2,.5,.65,.35,'box'),piece('sign-mini-3','Møte om færre møte',11,.5,.65,.35,'slab'),piece('trophy-mini-4','Årets sakshandsamar',9,.5,.65,.35,'box'),piece('meetingnotes-mini-5','Notat om notat',5,.5,.65,.35,'box')]},
{id:'kulekunst',name:'Kulekunst',brief:'Balanseprøve: 42–48 kg på kula og maks 2 cm skeivlast.',seconds:210,mini:true,ballRange:[42,48],maxSide:.02,items:repeat(4,i=>piece('sand-mini-'+i,'Sandpakke '+(i+1),50,.50,.75,.25,'soil'))},
{id:'langlastduell',name:'Langlastduell',brief:'To lange kolli. Utnytt heile planet og merk overhenget.',seconds:240,mini:true,maxExtraOver:.02,items:['board300','board400'].map(pick)}
];

export const missions=[{id:'free',name:'Fri lasting · Bossbibliotek',brief:'Vel fritt frå biblioteket. Ingen tidsfrist.',free:true,items:[]},...miniModes,...originalMissions.map((m,i)=>({...m,seconds:[120,100,115,125,115,100,135][i]})),...challengeDefs.map(([id,name,brief,seconds,ids])=>({id,name,brief,seconds,items:ids.map((id,i)=>({...library.find(o=>o.id===id),id:id+'-'+i}))}))];
export const catalog=library;
const instance=o=>({...o,x:0,z:0,rot:0,loaded:false,secured:false,long:false,y:0,support:null,supports:[],supportShares:[],compression:0});
export function makeGame(id='free',playMode='timed',rng=Math.random){const pool=missions.filter(m=>!m.free);const mission=id==='random'?pool[Math.min(pool.length-1,Math.floor(Math.max(0,rng())*pool.length))]:missions.find(m=>m.id===id)??missions[0];return {mission,playMode:mission.free?'free':playMode==='practice'?'practice':'timed',items:mission.items.map(instance),net:false,marked:false,gate:{position:'closed',left:true,right:true},extensions:newExtensions(),done:false,attempts:0,selected:null,elapsed:0,started:false,expired:false,serial:0,message:mission.free?'Opne bossbiblioteket og vel last.':'Trykk Start når du er klar.'}}
export function addItem(s,id){if(!s.mission.free||s.done||s.items.length>=40)return false;const o=library.find(o=>o.id===id);if(!o)return false;const q=instance({...o,id:o.id+'#'+(++s.serial)});s.items.push(q);s.selected=q.id;s.message=q.name+' er klar til lasting.';return true}
export function discard(s,id){if(!s.mission.free||s.done)return false;const o=s.items.find(o=>o.id===id);if(!o||o.loaded)return false;s.items=s.items.filter(q=>q!==o);if(s.selected===id)s.selected=null;return true}
export function start(s){if(s.done||s.started||s.mission.free)return false;s.started=true;s.message=s.playMode==='practice'?'Last, balanser og sikre. Du øver utan tidsfrist.':'Last, balanser og sikre før tida går ut.';return true}
export function tick(s,dt){if(!s.started||s.done||!Number.isFinite(dt)||dt<=0)return false;s.elapsed+=dt;if(s.playMode!=='practice'&&s.elapsed>=s.mission.seconds){s.elapsed=s.mission.seconds;s.done=true;s.expired=true;s.message='Tida er ute. Prøv oppdraget på nytt.';return true}return false}
export function active(s){return !s.done&&(s.mission.free||s.started)}

export function dims(o,rot=o.rot){return rot%180===0?[o.w,o.l]:[o.l,o.w]}

// Stack only on stable flat boxes or dense closed sacks. No stacking on appliances, glass or irregular objects.

// B05: bounded compression and multi-support contact, in metres/kg. Educational game model.
export const stackLimits=Object.freeze({height:1.8,layers:8,coverage:.94});
const softProfile={leaves:[.28,.018],bag:[.20,.012],soil:[.07,.0035],mattress:[.20,.008],branches:[.32,.020],twig:[.30,.018],tree:[.30,.016],root:[.08,.004]};
export const parentsOf=o=>o.supports?.length?o.supports:o.support?[o.support]:[];
export const effectiveHeight=o=>o.h*(1-(o.compression??0))*(1-(o.settledCompression??0));
const supports=o=>capacity(o)>0;
const dependents=(s,o)=>s.items.some(q=>q.loaded&&parentsOf(q).includes(o.id));
export const hasDependents=dependents;
const overlap=(a,b,w,l,x,z)=>Math.abs(a.x-x)<(dims(a)[0]+w)/2-1e-6&&Math.abs(a.z-z)<(dims(a)[1]+l)/2-1e-6;
// Universal stack placement; material/shape limits are fictional, not real load ratings.
export function capacity(o){
 if(softProfile[o.kind])return Math.min(45,o.kg);
 if(['pallet','stone','brick','metal','boards','treated','wood','logpile','slab'].includes(o.kind))return Math.min(300,Math.max(45,o.kg*3));
 if(['window','tv','pot','toilet','sink','microwave','appliance','speaker','dino','gnome','trophy'].includes(o.kind))return Math.min(8,o.kg*.10);
 if(['bike','grill','chair','root','roll','wheelbarrow','mower','ladder','pipe','gutter','tyre','tree'].includes(o.kind))return Math.min(45,o.kg*(o.pose==='side'?.85:.30));
 return Math.min(180,Math.max(5,o.kg*(o.pose==='side'?.75:1.25)));
}
function supportOK(o,qs,c){
 if(!c)return false;const [w,l]=dims(o),flat=o.pose==='side'||effectiveHeight(o)<=Math.min(w,l)*.8,need=flat?.40:effectiveHeight(o)>Math.min(w,l)*1.5?.62:.50;
 if(c.coverage+1e-6<need)return false;
 const pts=c.rects.flatMap(r=>[[r.x0,r.z0],[r.x0,r.z1],[r.x1,r.z0],[r.x1,r.z1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),half=arr=>{const h=[];for(const p of arr){while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=1e-10)h.pop();h.push(p)}return h};
 const lower=half(pts),upper=half([...pts].reverse()),hull=[...lower.slice(0,-1),...upper.slice(0,-1)],margin=Math.min(.025,Math.min(w,l)*.07);
 if(hull.length<3)return false;
 for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length];if(cross(a,b,[o.x,o.z])<margin*Math.hypot(b[0]-a[0],b[1]-a[1])-1e-7)return false}
 return qs.every((q,i)=>o.kg*c.shares[i]<=capacity(q)+1e-7)
}
function chain(s,o){const found=new Map(),visiting=new Set();function visit(p){if(visiting.has(p.id))return false;if(found.has(p.id))return true;visiting.add(p.id);for(const id of parentsOf(p)){const q=s.items.find(v=>v.loaded&&v.id===id);if(!q||!visit(q))return false}visiting.delete(p.id);found.set(p.id,p);return true}return visit(o)?[...found.values()]:null}
function layer(s,o){const memo=new Map();function depth(p){if(memo.has(p.id))return memo.get(p.id);memo.set(p.id,Infinity);const a=parentsOf(p);const n=a.length?1+Math.max(...a.map(id=>{const q=s.items.find(v=>v.loaded&&v.id===id);return q?depth(q):Infinity})):1;memo.set(p.id,n);return n}return depth(o)}
// Distribute the downward weight by contact area; never double-count common ancestors.
function loads(s){const a=s.items.filter(o=>o.loaded),mass=new Map(a.map(o=>[o.id,0]));for(const o of [...a].sort((a,b)=>layer(s,b)-layer(s,a))){const ids=parentsOf(o),shares=o.supportShares??ids.map(()=>1/ids.length),total=o.kg+(mass.get(o.id)??0);ids.forEach((id,i)=>mass.set(id,(mass.get(id)??0)+total*(shares[i]??0)))}return mass}
function aboveMass(s,id){return loads(s).get(id)??0}
function compressionFor(o,kg){const p=softProfile[o.kind];if(!p)return 0;return Math.min(p[0],Math.max(0,kg*p[1]/Math.max(.65,o.kg/15)))}
function contact(o,q){const [w,l]=dims(o),[qw,ql]=dims(q),x0=Math.max(o.x-w/2,q.x-qw/2),x1=Math.min(o.x+w/2,q.x+qw/2),z0=Math.max(o.z-l/2,q.z-ql/2),z1=Math.min(o.z+l/2,q.z+ql/2);return x1-x0>1e-7&&z1-z0>1e-7?{x0,x1,z0,z1,area:(x1-x0)*(z1-z0)}:null}
function contacts(o,qs){const rs=qs.map(q=>contact(o,q));if(rs.some(r=>!r))return null;const [w,l]=dims(o),xs=[...new Set(rs.flatMap(r=>[r.x0,r.x1]))].sort((a,b)=>a-b),zs=[...new Set(rs.flatMap(r=>[r.z0,r.z1]))].sort((a,b)=>a-b);let area=0;for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){const x=(xs[i]+xs[i-1])/2,z=(zs[j]+zs[j-1])/2;if(rs.some(r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1))area+=(xs[i]-xs[i-1])*(zs[j]-zs[j-1])}const total=rs.reduce((n,r)=>n+r.area,0);return {coverage:area/(w*l),shares:rs.map(r=>r.area/total),rects:rs}}
function reflow(s){const a=s.items.filter(o=>o.loaded);if(a.some(o=>!chain(s,o)||layer(s,o)>stackLimits.layers||effectiveHeight(o)>stackLimits.height+1e-7))return false;const m=loads(s);
 for(const o of a){const kg=m.get(o.id)??0;if(kg>capacity(o)+1e-7)return false;if(softProfile[o.kind]&&kg>o.kg+1e-7)return false;o.compression=compressionFor(o,kg)}
 for(const o of [...a].sort((a,b)=>layer(s,a)-layer(s,b))){const ids=parentsOf(o);if(!ids.length){o.y=0;continue}const qs=ids.map(id=>a.find(q=>q.id===id));if(qs.some(q=>!q||!supports(q)))return false;const heights=qs.map(q=>q.y+effectiveHeight(q)),top=Math.max(...heights);if(top-Math.min(...heights)>.004)return false;const c=contacts(o,qs);if(!supportOK(o,qs,c))return false;o.y=top;if(top+effectiveHeight(o)>stackLimits.height+1e-7)return false}
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],[w,l]=dims(p);if(overlap(q,p,w,l,p.x,p.z)&&p.y<q.y+effectiveHeight(q)-1e-6&&q.y<p.y+effectiveHeight(p)-1e-6)return false}return true
}
function simulate(s,o,x,z,rot){if(!Number.isFinite(x)||!Number.isFinite(z)||![0,90].includes(rot)||dependents(s,o))return null;const [w,l]=dims(o,rot);if(Math.abs(x)+w/2>spec.w/2+1e-7||z-l/2< -1e-7)return null;
 const over=longGeometry(o,x,z,rot).over;if(!longFit(s,o,x,z,rot))return null;
 const copy={...s,items:s.items.map(q=>({...q}))},item=copy.items.find(q=>q.id===o.id);if(!item)return null;Object.assign(item,{loaded:false,support:null,supports:[],supportShares:[],compression:0,y:0,w:o.w,h:o.h,pose:o.pose??'upright',shapeW:o.shapeW??o.w,shapeH:o.shapeH??o.h,shapeL:o.shapeL??o.l,l:o.l});if(!reflow(copy))return null;
 Object.assign(item,{x,z,rot});const hits=copy.items.filter(q=>q!==item&&q.loaded&&overlap(q,item,w,l,x,z));let ids=[],shares=[];
 if(hits.length){if(over>1e-7)return null;const top=Math.max(...hits.map(q=>q.y+effectiveHeight(q))),qs=hits.filter(q=>top-(q.y+effectiveHeight(q))<=.004);if(qs.some(q=>!supports(q)))return null;
  // Bridging is only allowed on rigid, level supports; soft stacks can still use one support.
  // Unequal compressed support heights are checked in reflow.
  const c=contacts(item,qs);if(!supportOK(item,qs,c))return null;ids=qs.map(q=>q.id);shares=c.shares;
 }
 Object.assign(item,{loaded:true,support:ids[0]??null,supports:ids,supportShares:shares});if(!reflow(copy))return null;return {copy,item}
}
export function placement(s,o,x,z,rot=o.rot){const q=simulate(s,o,x,z,rot);return q?{y:q.item.y,support:q.item.support,supports:q.item.supports,supportShares:q.item.supportShares,compression:q.item.compression}:null}
export function suggestPlacement(s,o,x,z,rot=o.rot){if(s.mission.id==='tanjatetris'){const xx=Math.round(x*20)/20,zz=Math.round(z*20)/20,p=placement(s,o,xx,zz,rot);if(p)return {x:xx,z:zz,...p}}const g=longGeometry(o,x,z,rot);if(o.longCargo&&rot===0&&g.l>spec.l&&Math.abs(g.start)<=longLimits.frontSnap){const frontZ=g.l/2,p=placement(s,o,x,frontZ,rot);if(p)return {x,z:frontZ,...p}}const exact=placement(s,o,x,z,rot);if(exact)return {x,z,...exact};const candidates=s.items.filter(q=>q.loaded&&q!==o&&Math.hypot(x-q.x,z-q.z)<=.14).sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z));for(const q of candidates){const p=placement(s,o,q.x,q.z,rot);if(p?.support)return {x:q.x,z:q.z,...p}}return null}
export function stackInfo(s,o){return {layer:layer(s,o),height:(o.y??0)+effectiveHeight(o),above:aboveMass(s,o.id),capacity:capacity(o),supports:parentsOf(o).length,compression:o.compression??0}}
export function canPlace(s,o,x,z,rot=o.rot){return !!placement(s,o,x,z,rot)}
function commitGeometry(s,copy){s.groupRig=null;for(const q of copy.items){const o=s.items.find(v=>v.id===q.id);if(!o)continue;const changed=o.y!==q.y||o.compression!==q.compression||o.loaded!==q.loaded||o.x!==q.x||o.z!==q.z||o.rot!==q.rot||o.pose!==q.pose;Object.assign(o,q);if(changed)o.secured=o.long=false}}
export function place(s,id,x,z,rot){const o=s.items.find(i=>i.id===id);if(!o||!active(s))return false;rot=rot??o.rot;const p=simulate(s,o,x,z,rot);if(!p){s.message=dependents(s,o)?'Ta av det som ligg oppå først.':(o.longCargo&&!longFit(s,o,x,z,rot)?'Lang last: utnytt planet og få plass til to skilde sikringspunkt.':'Ikkje nok stabil støtte eller ledig plass.');s.attempts++;return false}const affected=new Set([...(chain(s,o)??[]),...(chain(p.copy,p.item)??[])].map(v=>v.id));commitGeometry(s,p.copy);for(const q of s.items)if(affected.has(q.id))q.secured=q.long=false;s.net=false;s.marked=false;s.selected=id;s.message=o.support?'Lag '+stackInfo(s,o).layer+' · '+parentsOf(o).length+' støttepunkt · '+Math.round(stackInfo(s,o).height*100)+' cm høgd.':o.name+' er lasta.';return true}
export function remove(s,id){const o=s.items.find(i=>i.id===id);if(!o||!active(s))return false;if(dependents(s,o)){s.message='Ta av det som ligg oppå først.';return false}const affected=(chain(s,o)??[]).map(q=>q.id),copy={...s,items:s.items.map(q=>({...q}))},item=copy.items.find(q=>q.id===id);Object.assign(item,{loaded:false,secured:false,long:false,y:0,support:null,supports:[],supportShares:[],compression:0});if(!reflow(copy)){s.message='Endringa ville gjort stabelen ustabil.';return false}commitGeometry(s,copy);for(const q of s.items)if(affected.includes(q.id))q.secured=q.long=false;s.net=false;s.marked=false;s.message=o.name+' er sett av.';return true}
// Six orthogonal orientations (three resting faces, two yaw rotations).
export function setPose(s,id,pose){const o=s.items.find(q=>q.id===id);if(!o||!active(s)||!['upright','side','end'].includes(pose)||hasDependents(s,o))return false;
 const w=o.shapeW??o.w,h=o.shapeH??o.h,l=o.shapeL??o.l;
 if((o.pose??'upright')===pose)return true;
 const candidate={...o,shapeW:w,shapeH:h,shapeL:l,pose,w:pose==='side'?h:w,h:pose==='side'?w:pose==='end'?l:h,l:pose==='end'?h:l};
 if(!o.loaded){Object.assign(o,candidate);s.message='Stilling endra.';return true}
 const p=simulate(s,candidate,o.x,o.z,o.rot);if(!p){s.message='Ikkje plass eller støtte for denne stillinga.';return false}
 const affected=new Set([...(chain(s,o)??[]),...(chain(p.copy,p.item)??[])].map(v=>v.id));commitGeometry(s,p.copy);for(const q of s.items)if(affected.has(q.id))q.secured=q.long=false;s.net=false;s.marked=false;s.message='Stilling endra. Sikre på nytt.';return true}
export function lay(s,id){const o=s.items.find(q=>q.id===id);return !!o&&setPose(s,id,o.pose==='side'?'upright':'side')}
export function rotate(s,id){const o=s.items.find(i=>i.id===id);if(!o||!active(s))return false;const r=o.rot===0?90:0;if(o.loaded)return place(s,id,o.x,o.z,r);o.rot=r;return true}
// B08: fixed floor anchors, geometric force components in kgf-equivalent.
// Fictional capacities; not a certified lashing calculator.
export const rigSpec=Object.freeze({anchorCapacity:500,crossPreload:35,directLimit:210,contactTolerance:.035});
export const anchors=Object.freeze([-1,1].flatMap(side=>[cargoBed.hookInset,cargoBed.length-cargoBed.hookInset].map((z,i)=>Object.freeze({id:(side<0?'L':'R')+i,x:side*cargoBed.hookX,z,y:cargoBed.hookY,side}))));
export const anchorById=id=>anchors.find(a=>a.id===id);
export function surfaceMu(o){return ['washer','dryer','dishwasher','fridge','freezer','stove','microwave','appliance','metal','barrel','window','toilet','sink','pipe','slab','gutter','ladder'].includes(o.kind)?.18:['soil','leaves','bag','twig','branches','tyre'].includes(o.kind)?.45:['boards','treated','wood','pallet','log','logpile'].includes(o.kind)?.32:.28}
export function contactBounds(o){const [w,l]=dims(o);return {left:o.x-w/2,right:o.x+w/2,front:Math.max(0,o.z-l/2),rear:Math.min(spec.l,o.z+l/2),y:(o.y??0)+effectiveHeight(o)+.015}}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// Clip the anchor-to-anchor line against the actual cargo footprint.
export function strapContact(a,b,c){let lo=0,hi=1;for(const [key,min,max] of [['x',c.left,c.right],['z',c.front,c.rear]]){const d=b[key]-a[key];if(Math.abs(d)<1e-8){if(a[key]<min||a[key]>max)return null;continue}const u=(min-a[key])/d,v=(max-a[key])/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));if(hi-lo<.015)return null}return [lo,hi].map(t=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:c.y}))}
export function routeFor(o,type,idA,idB){
 const a=anchorById(idA),b=anchorById(idB);if(!a||!b||a===b||!o?.loaded)return null;
 const c=contactBounds(o);if(c.rear-c.front<.05)return null;
 if(type==='diagonal'){if(a.side===b.side||a.z===b.z)return null;const contacts=strapContact(a,b,c);return contacts?{type,a:a.id,b:b.id,points:[a,...contacts,b],limit:rigSpec.crossPreload}:null}
 if(type==='cross'){
  if(a.side===b.side)return null;
  const contacts=strapContact(a,b,c);if(contacts)return {type,a:a.id,b:b.id,points:[a,...contacts,b],limit:rigSpec.crossPreload};
  return null;
 }
 if(type==='direct'){
  if(a.side!==b.side)return null;
  const lo=a.z<b.z?a:b,hi=a.z<b.z?b:a;
  // One forward and one rearward leg must oppose longitudinal motion.
  const z=clamp((lo.z+hi.z)/2,c.front+.015,c.rear-.015);
  if(hi.z-lo.z<.30||z-lo.z<.06||hi.z-z<.06)return null;
  const x=clamp(o.x+(a.side<0?-1:1)*(c.right-c.left)*.30,c.left,c.right),p={x,z,y:c.y};
  return {type,a:a.id,b:b.id,points:[a,p,b],limit:rigSpec.directLimit};
 }
 return null
}
const routeKey=r=>[r.a,r.b].sort().join(':');
export function autoRoutes(o,type){
 const c=contactBounds(o),out=[];
 if(type==='cross'){
  for(const [a,b] of [['L0','R0'],['L1','R1'],['L0','R1'],['L1','R0']]){const r=routeFor(o,type,a,b);if(r)out.push(r)}return out.slice(0,2)
 }else{
  for(const side of [-1,1]){const list=anchors.filter(a=>a.side===side),r=routeFor(o,type,list[0].id,list.at(-1).id);if(r)out.push(r)}
 }return out
}
export function routesFor(o){return [...(o.secured?(o.crossRoutes??autoRoutes(o,'cross')):[]),...(o.long?(o.directRoutes??autoRoutes(o,'direct')):[])].map(r=>routeFor(o,r.type,r.a,r.b)).filter(Boolean)}

// Fictional compact bundle restraint: four real-position hooks, simulated common wrap.
const groupSignature=s=>JSON.stringify(s.items.filter(o=>o.loaded).map(o=>[o.id,o.x,o.z,o.y,o.rot,o.pose,effectiveHeight(o)]));
function bundle(s){const a=s.items.filter(o=>o.loaded);if(a.length<2||a.some(o=>longGeometry(o).over>1e-6))return null;const bounds=o=>{const [w,l]=dims(o);return [o.x-w/2,o.x+w/2,o.z-l/2,o.z+l/2,o.y??0,(o.y??0)+effectiveHeight(o)]};const b=a.map(bounds),near=(p,q)=>[0,2,4].every(i=>p[i]<=q[i+1]+.025&&q[i]<=p[i+1]+.025);const seen=new Set([0]);for(let n=0;n<a.length;n++)for(const i of [...seen])for(let j=0;j<a.length;j++)if(near(b[i],b[j]))seen.add(j);if(seen.size!==a.length)return null;const x0=Math.min(...b.map(v=>v[0])),x1=Math.max(...b.map(v=>v[1])),z0=Math.min(...b.map(v=>v[2])),z1=Math.max(...b.map(v=>v[3])),top=Math.max(...b.map(v=>v[5])),kg=a.reduce((n,o)=>n+o.kg,0);return {a,x0,x1,z0,z1,top,kg,x:(x0+x1)/2,z:(z0+z1)/2}}
export function groupRoutes(s){if(!s.groupRig||s.groupRig!==groupSignature(s))return [];const p=bundle(s);if(!p)return [];const c={x:p.x,z:p.z,y:p.top+.015};return [['L0','R1'],['R0','L1']].map(([a,b])=>({type:'direct',a,b,points:[anchorById(a),c,anchorById(b)],limit:450}))}
export function groupReport(s){const p=bundle(s);if(!p)return {ok:false,net:false,rig:false};const soft=p.a.every(o=>['leaves','bag','twig','branches'].includes(o.kind)),net=soft&&s.net&&enclosureClosed(s)&&p.top<=wallHeight(s)+.001&&p.kg<=180&&p.z0<=.055;
 const routes=groupRoutes(s);let forward=0,back=0,left=0,right=0,down=0;for(const r of routes){const c=r.points[1];for(const a of [r.points[0],r.points[2]]){const dx=a.x-c.x,dz=a.z-c.z,dy=c.y-a.y,n=Math.hypot(dx,dz,dy);forward+=r.limit*Math.max(0,dz)/n;back+=r.limit*Math.max(0,-dz)/n;left+=r.limit*Math.max(0,dx)/n;right+=r.limit*Math.max(0,-dx)/n;down+=r.limit*Math.max(0,dy)/n}}
 const mu=Math.min(...p.a.map(surfaceMu)),f=mu*(p.kg+down),rig=routes.length===2&&p.top<=1.25&&forward+f>=p.kg&&back+f>=p.kg*.5&&Math.min(left,right)+f>=p.kg*.5&&(!p.a.some(loose)||s.net);return {ok:net||rig,net,rig,forward:forward+f,back:back+f,lateral:Math.min(left,right)+f,down}
}
export function toggleGroup(s){if(!active(s))return false;if(groupRoutes(s).length){s.groupRig=null;s.message='Felles stroppar løyste.';return true}if(!bundle(s)){s.message='Pakk lasta tett saman før felles sikring.';return false}s.groupRig=groupSignature(s);for(const o of s.items){o.secured=o.long=false;o.crossRoutes=[];o.directRoutes=[]}s.message=groupReport(s).ok?'Felles kryss-sikring festa på fire krokar.':'Felles stroppar festa, men lasta treng betre støtte eller sikring.';return true}

export function anchorLoads(s){const loads=Object.fromEntries(anchors.map(a=>[a.id,0]));for(const o of s.items.filter(o=>o.loaded))for(const r of routesFor(o))for(const id of [r.a,r.b])loads[id]+=r.limit;for(const r of groupRoutes(s))for(const id of [r.a,r.b])loads[id]+=r.limit;return loads}
export function forceFromRoutes(o){
 let down=0,forward=0,back=0,left=0,right=0;const routes=routesFor(o),angles=[];
 for(const r of routes){const a=r.points[0],b=r.points.at(-1),p=r.points[1],q=r.points.at(-2);
  for(const [anchor,contact] of [[a,p],[b,q]]){const dx=anchor.x-contact.x,dz=anchor.z-contact.z,dy=contact.y-anchor.y,n=Math.hypot(dx,dz,dy);if(n<1e-6)continue;angles.push(Math.atan2(Math.max(0,dy),Math.hypot(dx,dz))*180/Math.PI);if(r.type==='cross'||r.type==='diagonal')down+=r.limit*Math.max(0,dy)/n;else{forward+=r.limit*Math.max(0,dz)/n;back+=r.limit*Math.max(0,-dz)/n;left+=r.limit*Math.max(0,dx)/n;right+=r.limit*Math.max(0,-dx)/n}}
 }
 return {down,forward,back,left,right,angles,routes}
}
export function setRig(s,id,type,a,b){
 const o=s.items.find(q=>q.id===id);if(!active(s)||!o?.loaded)return false;const r=routeFor(o,type,a,b);if(!r){s.message='Fest stroppen slik at han går over vald last og held i rett retning.';return false}
 s.groupRig=null;const down=type==='cross'||type==='diagonal',flag=down?'secured':'long',field=down?'crossRoutes':'directRoutes',old=o[flag]?(o[field]??autoRoutes(o,down?'cross':'direct')):[],key=routeKey(r),present=old.some(q=>routeKey(q)===key&&q.type===type);
 const next=present?old.filter(q=>routeKey(q)!==key):[...old.filter(q=>routeKey(q)!==key),r];if(next.length>4){s.message='Maks fire stroppar av same type på ein gjenstand.';return false}
 o[field]=next;o[flag]=next.length>0;s.message=present?'Stropp løyst.':'Stropp festa mellom '+a+' og '+b+'.';return true
}
function toggleRig(s,id,type){const o=s.items.find(q=>q.id===id);if(!active(s)||!o?.loaded)return false;s.groupRig=null;const flag=type==='cross'?'secured':'long',field=type==='cross'?'crossRoutes':'directRoutes';if(o[flag]){o[flag]=false;o[field]=[];s.message='Stroppane er løyste.';return true}const r=autoRoutes(o,type);if(!r.length){s.message='Ingen eigna festepunkt. Flytt lasta eller vel sikring i 3D.';return false}o[field]=r;o[flag]=true;s.message='Stroppar festa på '+o.name+'.';return true}
export function pullNet(s,a,b){const p=anchorById(a),q=anchorById(b);if(!p||!q||Math.min(p.z,q.z)>.32||Math.max(p.z,q.z)<1.68){s.message='Dra nettet frå framenden til bakenden.';return false}return toggleNet(s)}

export function secure(s,id){return toggleRig(s,id,'cross')}
export function toggleNet(s){if(!active(s)||!s.items.some(o=>o.loaded))return false;if(!s.net&&!enclosureClosed(s)){s.message='Lukk og lås alle karmar før nettet blir festa.';return false}s.net=!s.net;s.message=s.net?'Lastenettet er festa.':'Lastenettet er løyst.';return true}
export function metrics(s){const a=s.items.filter(o=>o.loaded),load=a.reduce((n,o)=>n+o.kg,0),mass=spec.tare+load-(s.gate.position==='removed'?spec.gateMass:0)+extensionInfo(s).mass;const balance=projectedBalance(s),ext=extensionInfo(s),p=massState(s),envelope=evaluateEnvelope(p),ball=balance.ball,side=balance.side,cgHeight=p.cg.y;const axle=mass-ball;const missing=a.filter(o=>!restraint(s,o).ok);const high=a.filter(o=>effectiveHeight(o)+(o.y??0)>wallHeight(s));return {load,mass,ball,side,cgHeight,axle,cg:p.cg,inertia:p.inertia,wheels:envelope.cases.static,stability:envelope,payload:payloadLimit(s),extensionMass:ext.mass,wallHeight:wallHeight(s),volume:spec.w*spec.l*wallHeight(s),moment:balance.moment,holdN:balance.holdN,missing:missing.map(o=>o.name),high:high.map(o=>o.name),count:a.length}}
export function issues(s){const m=metrics(s),a=[];if(s.mission.minFloor!=null&&s.items.filter(o=>o.loaded&&o.y<1e-6).reduce((n,o)=>n+o.w*o.l,0)<s.mission.minFloor)a.push('Fyll nesten heile golvflata.');if(s.mission.maxHeight!=null&&s.items.some(o=>o.loaded&&o.y+effectiveHeight(o)>s.mission.maxHeight+1e-6))a.push('Hald heile puslespelet under 60 cm.');if(s.mission.targetMass!=null&&m.load!==s.mission.targetMass)a.push('Treff nøyaktig '+s.mission.targetMass+' kg.');if(s.mission.requireNet&&!s.net)a.push('Fest nettet over heile hageavfallet.');if(s.mission.requireExtension&&!extensionInfo(s).complete)a.push('Monter og lås alle fire karmforhøgingane.');if(s.mission.ballRange&&(m.ball<s.mission.ballRange[0]-1e-7||m.ball>s.mission.ballRange[1]+1e-7))a.push('Målet er '+s.mission.ballRange.join('–')+' kg kuletrykk.');if(s.mission.maxSide!=null&&Math.abs(m.side)>s.mission.maxSide)a.push('Juster sidebalansen til maks '+s.mission.maxSide*100+' cm.');if(s.mission.maxExtraOver!=null&&longReport(s).extraOver>s.mission.maxExtraOver)a.push('Minimer overhenget.');if(m.load>payloadLimit(s))a.push('Overlast: '+Math.round(m.load-payloadLimit(s))+' kg for mykje.');const ex=extensionInfo(s);const overloaded=Object.entries(anchorLoads(s)).filter(([,kg])=>kg>rigSpec.anchorCapacity+1e-7);if(overloaded.length)a.push('For høg samla belastning på feste '+overloaded.map(([id])=>id).join(', ')+'. Fordel stroppane.');if(ex.unlocked)a.push('Fest alle monterte karmlåsar.');if(ex.count>0&&!ex.complete)a.push('Fullfør karmsettet eller ta av dei monterte forhøgingane.');if(!s.mission.free&&m.count===0)a.push('Lasteplanet er tomt.');if(s.gate.position==='open')a.push('Lukk bakluka eller ta henne av før avreise.');const over=rearOverhang(s);if(over>1e-7&&s.gate.position!=='removed')a.push('Ta av bakluka for transport med overheng.');const lr=longReport(s);if(!lr.marked)a.push('Merk alle utstikkande endar over 1 m.');if(!lr.holdOK)a.push('For stort veltemoment ved bakkanten. Flytt lang last fram eller del lasset.');if(s.gate.position==='closed'&&(!s.gate.left||!s.gate.right))a.push('Lås begge baklukelåsane.');if(!s.mission.free&&(s.mission.minLoad?m.load<s.mission.minLoad:m.count!==s.items.length))a.push(s.mission.minLoad?'Oppdraget krev minst '+s.mission.minLoad+' kg.':'Alle gjenstandane skal vera med.');if(m.ball<minBall(m.mass))a.push('For lågt kuletrykk. Flytt tung last framover.');if(m.ball>spec.ballMax)a.push('For høgt kuletrykk. Flytt last mot akslingen.');if(Math.abs(m.side)>spec.sideMax)a.push('Skeiv lastfordeling. Flytt last mot midten.');if(m.stability.wheelLift||m.stability.ballLift)a.push('Stabilitetsprøva viser avlasting av hjul eller kule. Flytt last lågare og mot midten.');if(m.missing.length){const o=s.items.find(o=>o.loaded&&!restraint(s,o).ok),r=restraint(s,o);a.push(o.name+': '+r.reason)}return a}
export function finish(s){if(!active(s))return false;const a=issues(s);if(a.length){s.message=a[0];s.attempts++;return false}s.done=true;s.message='Tanja er klar!';const m=metrics(s);return {score:Math.max(0,Math.round(1000-s.attempts*15-Math.abs(m.ball-Math.min(50,Math.max(20,m.mass*.07)))*3-Math.abs(m.side)*500-longReport(s).overPenalty+(s.playMode==='timed'?Math.max(0,s.mission.seconds-s.elapsed)*2:0))),elapsed:s.elapsed,overPenalty:longReport(s).overPenalty,...m}}

// Illustrative directional force balance in kgf-equivalent, not certified lashing calculations.

// Simplified educational kgf-equivalent model. Actual sidewall/anchor ratings are unknown.
const loose=o=>o.secure==='net'&&!['leaves','bag'].includes(o.kind)||['branches','tree'].includes(o.kind)&&!(o.longCargo&&o.secure==='strap');
export function restraint(s,o){
 const g=groupReport(s);if(g.ok&&o.loaded)return {ok:true,minor:false,forward:g.net?o.kg:g.forward,back:g.net?o.kg*.5:g.back,lateral:g.net?o.kg*.5:g.lateral,left:g.lateral,right:g.lateral,mu:surfaceMu(o),down:g.down??0,angles:[],routeCount:g.rig?2:0,need:[o.kg,o.kg*.5,o.kg*.5],reason:g.net?'Tett hageavfall blokkert og dekt.':'Felles kryss-sikring av tett lass.'};
 const slick=['washer','dryer','dishwasher','fridge','freezer','stove','microwave','appliance','metal','barrel','window','toilet','sink','pipe','slab'].includes(o.kind);
 const soft=['soil','leaves','bag','twig','branches'].includes(o.kind),y=o.y??0,[w,l]=dims(o),above=y+effectiveHeight(o)>wallHeight(s)+.001;
 const mu=surfaceMu(o),f=forceFromRoutes(o),loadAbove=aboveMass(s,o.id),groupMass=o.kg+loadAbove,friction=mu*(groupMass+f.down);
 const closed=enclosureClosed(s);
 // Credit only light, low, soft cargo against a nearby wall, never heavy or tall rigid loads.
 const contained=closed&&soft&&o.kg<=45&&!above&&y<.001;
 const frontSupport=contained&&o.z-l/2<=.055?o.kg:0;
 const rearSupport=contained&&closed&&spec.l-o.z-l/2<=.055?o.kg*.5:0;
 const wallLeft=contained&&o.x-w/2<=-spec.w/2+.055?o.kg*.5:0,wallRight=contained&&o.x+w/2>=spec.w/2-.055?o.kg*.5:0;
 // Flexible closed sacks/loose vegetation are contained by a secured net over locked sides.
 const cover=s.net&&closed&&soft&&o.kg<=45&&!above?o.kg*.70:0;
 const netNeeded=loose(o)||o.secure==='net'&&above,netOK=!netNeeded||s.net;
 const forward=friction+f.forward+frontSupport,back=friction+f.back+rearSupport+cover,left=friction+f.left+wallLeft+cover,right=friction+f.right+wallRight+cover,lateral=Math.min(left,right);
 const tipping=above&&!soft&&(effectiveHeight(o)/Math.min(w,l)>1.2)&&!(o.long&&o.secured);
 const stackHigh=y+effectiveHeight(o)>wallHeight(s)+.001;const stacked=(y>0||loadAbove>0)&&!(o.secured&&o.long||s.net&&closed&&soft&&!stackHigh&&groupMass<=45);
 const settle=settling(s),minor=settle.ok&&settle.items.some(v=>v.id===o.id);
 const groupOK=loadAbove===0||(forward>=groupMass&&back>=groupMass*.5&&lateral>=groupMass*.5);const lg=longGeometry(o),extended=lg.over>1e-7,extensionOK=!extended||(o.secured&&o.long&&lg.anchorOK&&lg.holdN<=f.down*9.81+1e-7&&lg.holdN<=longLimits.maxHoldN+1e-7&&projectedBalance(s).holdN<=longLimits.totalHoldN+1e-7);const ok=extensionOK&&netOK&&!tipping&&!stacked&&groupOK&&(forward>=o.kg||minor)&&back>=o.kg*.5&&lateral>=o.kg*.5;
 return {ok,minor,forward,back,lateral,left,right,tipping,stacked,mu,down:f.down,angles:f.angles,routeCount:f.routes.length,rearSupport,need:[o.kg,o.kg*.5,o.kg*.5],reason:!extensionOK?'Sikra lang last i begge retningar, og reduser baktungt overheng.':!netOK?'Dekk laus last med nett.':tipping?'Kan velta – bruk både tverr- og langsgåande sikring.':stacked?'Sikra den stabla lasta.':!groupOK?'Stroppane må halda heile stabelen.':minor&&ok?'Lita, avgrensa setjing mot framkarmen (spelmargin).':forward<o.kg?'Kan gli framover. Flytt inntil karm (lett last), eller sikre.':back<o.kg*.5?'Kan gli bakover.':lateral<o.kg*.5?'Kan gli sidevegs.':'Lasten ligg trygt i spelmodellen.'}
}
export function trial(s){return s.items.filter(o=>o.loaded).map(o=>{const r=restraint(s,o);return {id:o.id,name:o.name,ok:r.ok,reason:r.reason,dx:r.lateral<r.need[2]?.14:0,dz:r.minor?-(settling(s).items.find(v=>v.id===o.id)?.distance??0):r.forward<r.need[0]?-.20:r.back<r.need[1]?.20:0,tip:r.reason.includes('velta')?12:0}})}
export function longitudinal(s,id){return toggleRig(s,id,'direct')}

export const minBall=mass=>Math.max(5,Math.min(25,mass*.04));
export function gateAction(s,action){
 if(!active(s))return false;const g=s.gate;
 if(s.net){s.message='Løys nettet før du flyttar bakluka.';return false}if(s.extensions?.rear?.mounted){s.message='Ta av bakre karmforhøging før bakluka blir opna.';return false}
 if(action==='left'||action==='right'){if(g.position!=='closed'){s.message='Lukka bakluka før du brukar låsane.';return false}g[action]=!g[action];s.message=g[action]?'Låsen er festa.':'Låsen er opna.';return true}
 if(action==='lower'&&g.position==='closed'){if(g.left||g.right){s.message='Opne begge låsane først.';return false}g.position='open';s.message='Bakluka er nedfelt. Ikkje bruk henne som lasterampe.';return true}
 if(action==='remove'&&g.position==='open'){g.position='removed';s.message='Bakluka er teken av og sett på bakken.';return true}
 if((action==='raise'||action==='mount')&&rearOverhang(s)>1e-7){s.message='Lasta stikk ut. Flytt henne før du monterer eller lukkar.';return false}if(action==='mount'&&g.position==='removed'){g.position='open';g.left=g.right=false;s.message='Bakluka er sett tilbake på hengslene.';return true}
 if(action==='raise'&&g.position==='open'){g.position='closed';s.message='Bakluka er lukka. Fest begge låsane.';return true}
 return false
}

// Explicit gameplay margin, not a legal or engineering exemption.
// Only soft, covered, low, light vegetation/closed sacks on the floor. No credit for rigid cargo.
export const settlingLimits=Object.freeze({mass:60,perItem:30,travel:.20,moment:60});
export function settling(s){
 const loaded=s.items.filter(o=>o.loaded),items=[];
 if(!s.net||!enclosureClosed(s))return {ok:false,items,moment:0,deltaBall:0};
 for(const o of loaded){
  if(!['leaves','bag','twig','branches'].includes(o.kind)||o.kg>settlingLimits.perItem||effectiveHeight(o)>spec.h||o.y>.001||o.long||o.secured)continue;
  if(loaded.some(q=>parentsOf(q).includes(o.id)))continue;
  const [w,l]=dims(o),gap=Math.max(0,o.z-l/2);
  if(gap<=.055||gap>settlingLimits.travel)continue;
  // Only an unobstructed path to the front wall; do not model a collision with other cargo as harmless.
  if(loaded.some(q=>q!==o&&Math.abs(q.x-o.x)<(dims(q)[0]+w)/2-1e-6&&q.z-dims(q)[1]/2<o.z+l/2&&q.z+  dims(q)[1]/2>0))continue;
  items.push({id:o.id,kg:o.kg,distance:gap});
 }
 const mass=items.reduce((a,v)=>a+v.kg,0),moment=items.reduce((a,v)=>a+v.kg*9.81*v.distance,0),deltaBall=moment/(9.81*spec.axle);
 const balance=projectedBalance(s),total=balance.mass,ball=balance.ball;
 const ok=items.length>0&&mass<=settlingLimits.mass&&moment<=settlingLimits.moment&&ball>=minBall(total)&&ball+deltaBall<=spec.ballMax;
 return {ok,items,moment,deltaBall,mass};
}

export function rearOverhang(s){return Math.max(0,...s.items.filter(o=>o.loaded).map(o=>longGeometry(o).over))}
export function markLoad(s){const a=markingTargets(s);if(!active(s)||!a.length)return false;s.marked=!s.marked;s.message=s.marked?'Raud og kvit merking festa på '+a.length+' utstikkande endar.':'Merking fjerna.';return true}

// B10/B11. Trial is read-only until a verified safe settlement is committed.
export function prepareTrial(s){
 const base=trial(s),settle=settling(s),copy={...s,items:s.items.map(o=>({...o}))},moves=[];
 if(settle.ok&&base.every(v=>v.ok)&&!issues(s).length){
  for(const v of settle.items){const o=copy.items.find(q=>q.id===v.id),p=simulate(copy,o,o.x,o.z-v.distance,o.rot);if(!p)return {ok:false,moves:[],visual:base};const next=p.copy.items.find(q=>q.id===o.id);next.settledCompression=Math.min(.08,(o.settledCompression??0)+.04);copy.items=p.copy.items;moves.push({id:o.id,dz:-v.distance,compression:next.settledCompression})}
  if(!reflow(copy)||issues(copy).length)return {ok:false,moves:[],visual:base};
  return {ok:true,moves,visual:base.map(v=>({...v,dz:moves.find(m=>m.id===v.id)?.dz??0,settle:moves.find(m=>m.id===v.id)?.compression??null})),signature:JSON.stringify(s.items),ballBefore:metrics(s).ball,ballAfter:metrics(copy).ball}
 }
 return {ok:base.every(v=>v.ok)&&!issues(s).length,moves:[],visual:base.map(v=>{const o=s.items.find(q=>q.id===v.id);let dx=v.dx,dz=v.dz;for(let k=0;k<9;k++){if(placement(s,o,o.x+dx,o.z+dz,o.rot))break;dx*=.5;dz*=.5}if(!placement(s,o,o.x+dx,o.z+dz,o.rot)){dx=0;dz=0}return {...v,dx,dz}})}
}
export function commitTrial(s,p){if(!active(s)||!p?.ok||!p.moves.length||p.signature!==JSON.stringify(s.items))return false;const q=prepareTrial(s);if(!q.ok||JSON.stringify(q.moves)!==JSON.stringify(p.moves))return false;const copy={...s,items:s.items.map(o=>({...o}))};for(const m of q.moves){const o=copy.items.find(v=>v.id===m.id);o.z+=m.dz;o.settledCompression=m.compression}if(!reflow(copy)||issues(copy).length)return false;commitGeometry(s,copy);s.message='Kontrollert setjing · kule '+metrics(s).ball.toFixed(1)+' kg.';return true}
export const bestKey=s=>'gtanja.load.best.v1.'+s.mission.id+'.'+s.playMode;
export function betterResult(a,b){return !b||a.score>b.score||a.score===b.score&&a.elapsed<b.elapsed}
