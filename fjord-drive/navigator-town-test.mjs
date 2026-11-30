import {makeNetwork,nodes,links,spawn,destinations,waterInfo} from './town-plan-11.mjs';
import {buildFjord} from './navigator-world.mjs';
import assert from 'node:assert/strict';
const meshes=[];
class Entity{constructor(name){this.name=name;this.children=[]}addChild(e){this.children.push(e)}addComponent(k,v){this[k]=v}}
class Material{constructor(){this.diffuse={set(){}};this.emissive={set(){}};this.diffuseMapTiling={set(){}}}update(){}}
class Mesh{constructor(){meshes.push(this)}setPositions(p){this.p=p}setNormals(n){this.n=n}setUvs(i,u){this.uv=u}setIndices(i){this.i=i}update(){}}
class Texture{setSource(){}}
const pc={Entity,StandardMaterial:Material,Mesh,Texture,MeshInstance:class{},calculateNormals:p=>p.map(()=>0),PIXELFORMAT_RGBA8:1,ADDRESS_REPEAT:1};
globalThis.document={createElement:()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}})})};
const w=buildFjord(pc,{root:new Entity('root'),graphicsDevice:{}});
let checks=0;const check=(v,msg)=>{assert(v,msg);checks++};
const adj=Object.fromEntries(Object.keys(nodes).map(n=>[n,[]]));for(const [a,b] of links){adj[a].push(b);adj[b].push(a)}for(const a of ['rW','rE','rS','rN'])for(const b of ['rW','rE','rS','rN'])adj[a].push(b);
const visited=new Set(),q=['works'];while(q.length){const a=q.pop();if(visited.has(a))continue;visited.add(a);q.push(...adj[a])}check(visited.size===Object.keys(nodes).length,'road graph connected');
check(w.isRoad(spawn.x,spawn.z),'spawn road');check(!w.wet(spawn.x-4.8,spawn.z),'trailer spawn dry');
let length=0,steep=0,maxGrade=0;
for(const path of w.paths)for(let i=0;i<path.points.length;i++){const [x,z]=path.points[i];check(w.isRoad(x,z),'road continuity');check(!w.wet(x,z),'no flooded road');check(Number.isFinite(w.height(x,z)),'height finite');check(!w.obstacles.some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<1.1),'clear road center');if(i){const [a,b]=path.points[i-1],d=Math.hypot(x-a,z-b),g=Math.abs(w.roadHeight(x,z,path.type)-w.roadHeight(a,b,path.type))/Math.max(.001,d);length+=d;maxGrade=Math.max(g,maxGrade);if(g>.18)steep++}}
check(maxGrade<.121,'grade limit');
for(const t of destinations){check(w.isRoad(t.x,t.z),'destination accessible');check(!w.wet(t.x,t.z),'dry destination')}
for(const m of meshes){check(m.p.every(Number.isFinite),'finite geometry');check(m.p.length/3<=60000,'16-bit mesh size');check(m.i.every(i=>i>=0&&i<m.p.length/3&&Number.isInteger(i)),'indices');check(m.uv.length===m.p.length/3*2,'UV count')}
check(w.stats.tunnelM>180,'tunnel length');check(w.stats.bridges===5,'bridges');check(w.stats.waterfalls===1,'waterfall');check(w.stats.birBuildings>=2,'BIR');check(w.paths.some(p=>p.type==='private'&&p.w===4.8),'private roads');check(w.paths.filter(p=>p.type==='ring').length===1,'one roundabout');
const graph=Object.fromEntries(Object.keys(nodes).map(k=>[k,[]]));
for(const p of w.paths){if(p.type==='ring')continue;const d=p.chain.at(-1),speed=(p.w>=9?45:p.w<5?15:25)/3.6;graph[p.a].push([p.b,d/speed]);graph[p.b].push([p.a,d/speed])}
const ring=['rE','rN','rW','rS'];for(let i=0;i<4;i++){const a=ring[i],b=ring[(i+1)%4],sec=24*Math.PI/2/(22/3.6);graph[a].push([b,sec]);graph[b].push([a,sec])}
let longest=0,pair=[];for(const start of Object.keys(nodes)){const dist=Object.fromEntries(Object.keys(nodes).map(k=>[k,Infinity]));dist[start]=0;const pending=new Set(Object.keys(nodes));while(pending.size){let a=[...pending].sort((a,b)=>dist[a]-dist[b])[0];pending.delete(a);for(const [b,d] of graph[a])dist[b]=Math.min(dist[b],dist[a]+d)}for(const [b,d] of Object.entries(dist)){check(Number.isFinite(d),'all districts reachable');if(d>longest){longest=d;pair=[start,b]}}}
console.log(JSON.stringify({estimatedLongestShortestRouteSeconds:longest,pair}));
console.log(JSON.stringify({checks,nodes:visited.size,roads:w.paths.length,roadKm:length/1000,steepSegments:steep,maxGrade,obstacles:w.obstacles.length,...w.stats}));

check(w.stats.signs>=40,'district signs');check(w.stats.sportFields===1,'sports pitch');check(w.stats.containers>=3,'recycling stations');check(w.stats.parkedCars>=10,'parked cars');check(w.stats.roadMarkers>=25,'roadside markers');w.animate(1/60);console.log('PASS district details');
import {Lightning} from './navigator-drive.mjs';
check(w.stats.curvedTurns>=150,'curved intersections');check(w.stats.birAreaM2>=12000,'larger BIR');check(w.stats.containers>=8,'recycling bays');
const cases=[
 ['right',[100,2.2,Math.PI/2],p=>p.x>135&&p.z<16?-.5:0,1000,p=>p.z>100],
 ['left',[100,2.2,Math.PI/2],p=>p.x>135&&p.z>-16?.5:0,1000,p=>p.z<-100],
 ['roundabout exit',[-75,2.208,Math.PI/2],p=>p.z>21&&p.x>-12&&p.x<17?-.5:0,1000,p=>p.z>65],
 ['roundabout circle',[-75,2.208,Math.PI/2],()=>0,1800,p=>Math.hypot(p.x,p.z)>19&&Math.hypot(p.x,p.z)<29]
];
for(const [name,start,command,steps,finish] of cases){const p=new Lightning();p.reset(...start);let off=0;for(let i=0;i<steps;i++){p.step(1/60,{gear:1,gas:1,steer:command(p),laneSupport:true},w);if(w.surface(p.x,p.z)!=='asphalt')off++}check(off===0,name+' stays on asphalt');check(finish(p),name+' completes');console.log({name,offRoadSteps:off,x:p.x,z:p.z,speed:p.speed})}
console.log('PASS junction scenarios',checks);

check(w.stats.minTurnRadius>=7.5,'minimum assisted radius');
check(w.stats.yieldLines===4&&w.stats.roundaboutArrows===4,'roundabout markings');
check(w.stats.junctionTriangles>1000&&w.stats.markingRuns>1000,'road graphics');
check(w.stats.roadSigns>=30,'road signs');
for(const t of w.laneData.turns)for(const [x,z] of t.pts){check(w.isRoad(x,z),'turn lies on pavement');check(!w.wet(x,z),'turn dry')}
console.log('PASS world road revision',checks);

check(w.stats.rejectedTurns===0,'no impossible assisted turns');
check(w.stats.civicBuildings===4&&w.stats.civicAccess===5,'all civic facilities');
check(w.stats.apartments>=6,'apartments');
check(w.stats.materialsUpgraded===12,'material pass');
check(w.stats.triangles<550000,'geometry budget');
for(const site of w.civicSites){const edge=site.x<72?site.x+site.w/2:site.x-site.w/2;for(let x=Math.min(edge,72);x<=Math.max(edge,72);x+=.5){check(w.isRoad(x,site.z),'civic arrival road');check(!w.wet(x,site.z),'arrival dry');check(!w.obstacles.some(o=>Math.abs(o.x-x)<o.hx+.9&&Math.abs(o.z-site.z)<o.hz+.9),'arrival clear')}}
let samples=0,bad=[];
for(const t of w.laneData.turns){let yaw=Math.atan2(t.pts[1][0]-t.pts[0][0],t.pts[1][1]-t.pts[0][1]),tx=t.pts[0][0]-4.8*Math.sin(yaw),tz=t.pts[0][1]-4.8*Math.cos(yaw),off=0,coll=0;
for(let i=1;i<t.pts.length;i++){const [x,z]=t.pts[i],a=t.pts[i-1];yaw=Math.atan2(x-a[0],z-a[1]);const hx=x-2.2*Math.sin(yaw),hz=z-2.2*Math.cos(yaw),tyaw=Math.atan2(hx-tx,hz-tz);tx=hx-2.6*Math.sin(tyaw);tz=hz-2.6*Math.cos(tyaw);for(const [cx,cz,angle,len] of [[x,z,yaw,2.1],[tx,tz,tyaw,1.45]])for(const end of [-len,len])for(const side of [-1,1]){const xx=cx+end*Math.sin(angle)+side*.95*Math.cos(angle),zz=cz+end*Math.cos(angle)-side*.95*Math.sin(angle);samples++;if(!w.isRoad(xx,zz))off++;if(w.nearObstacles(xx,zz).some(o=>Math.abs(xx-o.x)<o.hx&&Math.abs(zz-o.z)<o.hz))coll++}}if(off||coll)bad.push({node:t.node,id:t.id,off,coll})}
console.log({samples,bad});check(!bad.length,'swept vehicle footprint in pavement and clear');
console.log('WELTBAU checks',checks);
