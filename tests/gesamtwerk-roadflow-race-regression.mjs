import assert from 'node:assert/strict';
import {buildRoadSurface,bridgeDeck,roadElevation} from '../gesamtwerk/road-surface-rx1.mjs';
import {blendedRoadHeight,flowFactor} from '../gesamtwerk/flow-world-rx5.mjs';
import {raceFrameBudget,freeDriveBudget} from '../gesamtwerk/gameplay-view-250.mjs';
import {Lightning} from '../gesamtwerk/drive-21.mjs';

const check=(name,fn)=>{fn();console.log('PASS '+name)};
check('ROADFLOW pavement and shoulder mesh topology',()=>{
 const net={segments:[{a:[-5,0],b:[5,0],w:4,type:'road'}],nearest:()=>null};
 const design={junctions:[],pavementDistance:(x,z)=>Math.hypot(Math.max(0,Math.abs(x)-5),z)-2};
 const road={},shoulder={},stats={},counts=new Map();
 buildRoadSurface({net,lanes:{turns:[]},design,h:()=>0,road,shoulder,stats,add:(material,p,ix)=>{
  assert.ok(p.length%3===0&&p.every(Number.isFinite));
  assert.ok(ix.length%3===0&&ix.every(i=>Number.isInteger(i)&&i>=0&&i<p.length/3));
  for(let i=0;i<ix.length;i+=3){
   const [a,b,c]=ix.slice(i,i+3).map(j=>j*3);
   const area=(p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2]);
   assert.ok(area>1e-8,'positive non-degenerate triangle');
  }
  counts.set(material,(counts.get(material)||0)+ix.length/3);
 }});
 assert.ok(stats.roadSurfaceTriangles>0&&stats.vergeTriangles>0);
 assert.equal(counts.get(road),stats.roadSurfaceTriangles);
 assert.equal(counts.get(shoulder),stats.vergeTriangles);
 assert.ok(stats.roadVertices<=stats.roadRawVertices);
});
check('bridge deck and terrain fallback',()=>{
 const net={nearest:()=>({s:{type:'bridge',w:4},d:1}),roadHeight:()=>5};
 assert.equal(bridgeDeck(net,0,0),5);
 assert.equal(roadElevation(net,()=>2,0,0),5);
 assert.equal(roadElevation({nearest:()=>null},()=>2,0,0),2);
 assert.equal(bridgeDeck({...net,nearest:()=>({s:{type:'bridge',w:4},d:4})},0,0),null);
 assert.equal(blendedRoadHeight({nearest:()=>null},0,0,2),2);
});
check('race budget at four frame rates and fixed-step remainder',()=>{
 for(const fps of [15,30,60,120]){
  let traffic=0,player=0,remainder=0;
  for(let i=0;i<fps*10;i++){
   const t=raceFrameBudget(1/fps);traffic+=t;remainder+=t;
   while(remainder+1e-12>=1/60){player+=1/60;remainder-=1/60;}
  }
  assert.ok(Math.abs(traffic-10)<1e-9);
  assert.ok(Math.abs(traffic-player)<1/60+1e-9);
 }
});
check('race budget bounds and no wall-time catch-up',()=>{
 for(const bad of [NaN,Infinity,-Infinity,-1,undefined])assert.equal(raceFrameBudget(bad),0);
 assert.equal(raceFrameBudget(0),0);
 assert.equal(raceFrameBudget(.1),.1);
 assert.equal(raceFrameBudget(2),.1);
 assert.ok(freeDriveBudget(.1,2)>raceFrameBudget(.1));
});
check('arcade pace isolated from reverse, winter and non-free modes',()=>{
 assert.equal(flowFactor({free:true,gear:1}),1.55);
 assert.equal(flowFactor({free:true,bir:true,gear:1}),1.4);
 for(const surface of ['ice','packed_snow'])assert.equal(flowFactor({free:true,surface,gear:1}),1);
 assert.equal(flowFactor({free:true,gear:-1}),1);
 assert.equal(flowFactor({free:false,gear:1}),1);
});
check('actual Lightning model: free drive boost and reverse isolation',()=>{
 const world={surface:()=> 'asphalt',height:()=>0,isRoad:()=>true,speedLimit:()=>10,obstacles:[],bounds:{minX:-1e5,maxX:1e5,minZ:-1e5,maxZ:1e5}};
 function run(boost,gear=1){
  const car=new Lightning();car.reset(0,-80,0);
  for(let n=0;n<900;n++){
   car.step(1/60,{gas:1,gear,steer:0,coupled:true,freeDriveBoost:boost},world);
   assert.ok([car.speed,car.x,car.z,car.tx,car.tz].every(Number.isFinite));
  }
  return car.speed;
 }
 assert.ok(run(true)>run(false)*1.15,'free drive boost retained');
 assert.ok(Math.abs(run(true,-1)-run(false,-1))<1e-8,'reverse unchanged');
});
console.log('ROADFLOW + race timing regression passed (model only; not physical acceptance).');
