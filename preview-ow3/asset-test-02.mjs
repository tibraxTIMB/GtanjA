import {buildTanja} from './tanja-02.mjs';
import {buildFjord} from './world-02.mjs';
import {buildCarShell} from './car-02.mjs';
const meshes=[],textures=[],texts=[];
class Entity{constructor(name){this.name=name;this.children=[];this.enabled=true}addChild(e){this.children.push(e)}addComponent(t,c){this[t]={...c};if(c.meshInstances)for(const v of c.meshInstances)v.mesh.name=this.name}setLocalPosition(...p){this.pos=p}setPosition(...p){this.pos=p}setLocalScale(...s){this.scale=s}setLocalEulerAngles(){}setEulerAngles(){}}
class Material{constructor(){this.diffuse={set(){}};this.emissive={set(){}};this.diffuseMapTiling={set(){}}}update(){}}
class Mesh{constructor(){meshes.push(this)}setPositions(p){this.p=p}setNormals(n){this.n=n}setUvs(i,u){this.uv=u}setIndices(i){this.i=i}update(){}}
class Texture{constructor(d,c){textures.push(c)}setSource(){}}
const pc={Entity,StandardMaterial:Material,Mesh,Texture,MeshInstance:class{constructor(mesh,material){this.mesh=mesh;this.material=material}},calculateNormals:p=>p.map(()=>0),PIXELFORMAT_RGBA8:1,ADDRESS_REPEAT:1};
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),fillText:(t)=>texts.push(t)},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const app={root:new Entity('root'),graphicsDevice:{}};
const trailer=buildTanja(pc,app),world=buildFjord(pc,app);buildCarShell(pc,app,new Entity('body'));trailer.apply({stowed:true,latched:true});trailer.lights(true,true);trailer.lights(false,false);
let count=0;function check(x,m){if(!x)throw Error(m);count++}
check(trailer.wheels.length===2,'single axle');
check(texts.filter(x=>x==='TANJA').length===2,'rear and side text');
check(textures.some(x=>x.width===2048&&x.height===512),'2K side atlas');
check(textures.some(x=>x.width===1024&&x.height===512),'rear atlas');
for(const m of meshes){check(m.p.every(Number.isFinite),'finite vertices '+m.name);check(m.i.every(i=>Number.isInteger(i)&&i>=0&&i<m.p.length/3),'index bounds '+m.name);if(m.uv)check(m.uv.length===m.p.length/3*2,'UV count '+m.name);if(m.name==='Flame and heart livery'||m.name==='Rear brand'){const p=m.p,i=m.i,a=i[0]*3,b=i[1]*3,c=i[2]*3,u=p.slice(b,b+3).map((v,j)=>v-p[a+j]),v=p.slice(c,c+3).map((v,j)=>v-p[a+j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];check(n.reduce((s,x,j)=>s+x*m.n[j],0)>0,'outward decal winding')}}
for(const [x,z] of [[0,-80],[120,-76],[143,-260],[-135,-82]])check(world.isRoad(x,z),'target on road');
console.log({checks:count,meshes:meshes.length,textures:textures.length,roadSegments:world.segments.length});