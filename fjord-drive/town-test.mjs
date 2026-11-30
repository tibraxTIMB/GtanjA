import {makeNetwork,nodes,links,spawn,destinations,waterInfo} from './town-plan.mjs';
import {buildFjord} from './town-world.mjs';
import assert from 'node:assert/strict';
const meshes=[];
class Entity{constructor(name){this.name=name;this.children=[]}addChild(e){this.children.push(e)}addComponent(k,v){this[k]=v}}
class Material{constructor(){this.diffuse={set(){}};this.diffuseMapTiling={set(){}}}update(){}}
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
console.log(JSON.stringify({checks,nodes:visited.size,roads:w.paths.length,roadKm:length/1000,steepSegments:steep,maxGrade,obstacles:w.obstacles.length,...w.stats}));
