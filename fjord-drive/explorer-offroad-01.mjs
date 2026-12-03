// Free-roam offroad explorer. No coordinates enter the public navigation graph.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const secrets=[
 ['rest','Kongestolen','Tanja: Endeleg ein stol med skikkeleg utsikt.','chair'],
 ['waffle','Reservevaffelen','Tanja: Vigdis har beredskapslager, ser eg.','waffle'],
 ['plan','Rolf sitt hemmelege plankontor','Tanja: Her er sjølv graset regulert.','plan'],
 ['elk','Elgopaten sin fristad','Tanja: Her har nokon teke seg elgferie.','shelter'],
 ['grill','Den bortgløymde grillen','Tanja: Nokon gløymde grillen. Ikkje meg!','grill'],
 ['cup','Fjordkaffien','Tanja: Ein kaffikopp på ein stad der ingen skulle tru.','cup'],
 ['golf','Den siste golfballen','Tanja: Den ballen må ha vore eit imponerande utslag.','golf'],
 ['strap','Den gylne stroppen','Tanja: Ein skikkeleg skatt for ein tilhengjar.','strap'],
 ['mini','Miniatyrstasjonen','Tanja: Her er til og med boset på ferie.','bin'],
 ['flag','Den gamle festivalen','Tanja: Festen er slutt, men flagget lever.','flag'],
 ['bench','Benken utan vedtak','Tanja: Ikkje eit einaste kommunestyre i sikte.','bench'],
 ['hat','Kapteinen på land','Tanja: Ein kaptein utan båt. Det er kreativt.','hat']
];
export function chooseSecretSites({bounds,clear,near,height,wet}){const out=[];let seed=47031;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<16000&&out.length<secrets.length;i++){const x=bounds.minX+30+rand()*(bounds.maxX-bounds.minX-60),z=bounds.minZ+30+rand()*(bounds.maxZ-bounds.minZ-60),q={x,z};const n=near(x,z);if(!n||n.d<24||n.d>65||wet(x,z)||!clear(x,z,6)||out.some(v=>hypot(v,q)<95))continue;const y=height(x,z);if(!Number.isFinite(y)||y<.3)continue;if([[5,0],[-5,0],[0,5],[0,-5]].some(([dx,dz])=>wet(x+dx,z+dz)||!clear(x+dx,z+dz,2)||Math.abs(height(x+dx,z+dz)-y)>1.6))continue;const [id,title,line,kind]=secrets[out.length];out.push({...q,id,title,line,kind})}return out}
export function poseSafe(p,w){if(!p||![p.x,p.z,p.tx,p.tz,p.yaw,p.tyaw].every(Number.isFinite))return false;const b=w.bounds;for(const [x,z,yaw,len] of [[p.x,p.z,p.yaw,2.1],[p.tx,p.tz,p.tyaw,1.45]]){for(const t of [-len,0,len]){const X=x+Math.sin(yaw)*t,Z=z+Math.cos(yaw)*t;if(b&&(X<b.minX+3||X>b.maxX-3||Z<b.minZ+3||Z>b.maxZ-3)||w.wet?.(X,Z))return false;if((w.nearObstacles?.(X,Z)??w.obstacles??[]).some(o=>Math.abs(X-o.x)<o.hx+1.25&&Math.abs(Z-o.z)<o.hz+1.25))return false}}return Math.abs(Math.atan2(Math.sin(p.yaw-p.tyaw),Math.cos(p.yaw-p.tyaw)))<.9}
export const newExplorer=()=>({offroad:false,terrainTime:0,stuck:0,anchor:null,poses:[],last:null,clock:0,travel:0,cool:0});
export function explorerStep(s,dt,p,{enabled=false,offroad=false,demand=0,brake=0,sites=[],found={},safe=()=>false}={}){dt=clamp(dt,0,.15);if(!enabled){Object.assign(s,newExplorer());return null}const prior=s.last,delta=prior?hypot(p,prior):0;s.last={x:p.x,z:p.z};s.cool=Math.max(0,s.cool-dt);if(delta>10){Object.assign(s,newExplorer());return null}s.clock+=dt;if(s.clock>=.5){s.clock=0;if(safe(p)){const last=s.poses.at(-1);if(!last||hypot(last,p)>3){s.poses.push({x:p.x,z:p.z,tx:p.tx,tz:p.tz,yaw:p.yaw,tyaw:p.tyaw});if(s.poses.length>80)s.poses.shift()}}}s.terrainTime=offroad?Math.min(5,s.terrainTime+dt):Math.max(0,s.terrainTime-dt*2);s.stuck=offroad&&demand>.35&&brake<.05&&Math.abs(p.speed)<.18?s.stuck+dt:Math.max(0,s.stuck-dt*.8);if(offroad&&delta<2)s.travel+=delta;
 if(s.terrainTime>1.2&&!s.offroad){s.offroad=true;return {kind:'enter'}}if(s.terrainTime===0)s.offroad=false;
 if(s.offroad&&s.travel>12&&Math.abs(p.speed)<.8&&s.cool===0){const v=sites.find(v=>!found[v.id]&&hypot(v,p)<5.5);if(v){s.cool=4;return {kind:'found',site:v}}}return null}
export function rescuePose(s,p,w){return [...s.poses].reverse().find(v=>hypot(v,p)>=4&&hypot(v,p)<=90&&poseSafe(v,w))??null}

// Exploration medals are based on distinct terrain cells, not repeated loops.
export const explorerMedals=[{id:'first',title:'Ut av allfarveg',cells:3},{id:'wander',title:'Bygda på kryss og tvers',cells:12},{id:'wild',title:'Tanja Pathfinder',cells:30}];
export function explorerCell(p){return Math.floor(p.x/40)+':'+Math.floor(p.z/40)}
export function explorerVisit(j,p,{active=false,safe=false,travel=0}={}){if(!active||!safe||travel<12||Math.abs(p.speed)<.3)return null;const k=explorerCell(p);if(j.cells.includes(k)||j.cells.length>=1500)return null;j.cells.push(k);const medal=explorerMedals.find(m=>j.cells.length>=m.cells&&!j.medals.includes(m.id));if(medal)j.medals.push(medal.id);return {medal:medal??null}}
export function readExplorerJournal(storage){try{const v=JSON.parse(storage.getItem('gtanja.explorer.journal.v1')||'{}');return {cells:Array.isArray(v.cells)?[...new Set(v.cells.filter(k=>typeof k==='string'&&/^-?\\d+:-?\\d+$/.test(k)))].slice(0,1500):[],medals:Array.isArray(v.medals)?v.medals.filter(id=>explorerMedals.some(m=>m.id===id)):[]}}catch{return {cells:[],medals:[]}}}
