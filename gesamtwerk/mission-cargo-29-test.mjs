import assert from 'node:assert/strict';
import {carriedLoad} from './field-28.mjs';
import {cargoVariant,buildMissionCargo} from './mission-cargo-29.mjs';
import {campaign} from './campaign-35.mjs';
import {jobs,incidents,createJob,current,finish,fresh} from './activities-31.mjs';
import {sortPlan,sortTarget,sortDeliver} from './gameplay-revival-gr1.mjs';
import {loadMission} from './load-bridge-75.mjs';
import {cargoBed} from './cargo-bed-85.mjs';
import {townsfolk} from './town-npc-32.mjs';

const defaults=['boxes','wood','patient','water','crowd','goat','tracker'];
const models=new Set();
function inspect(key){
 if(!key||defaults.includes(key))return;
 const parts=[];
 buildMissionCargo(key,null,(_,name,type,pos,size,color)=>{
  parts.push({name,type,pos,size,color});
  return {setLocalEulerAngles(x){assert.equal(x,90);[size[1],size[2]]=[size[2],size[1]]}};
 },rgb=>rgb);
 assert(parts.length>0&&parts.length<30,key);
 let top=0;
 for(const {pos:[x,y,z],size:[w,h,d],color} of parts){
  assert(color.length===3&&color.every(n=>n>=0&&n<=1));
  assert(Math.abs(x)+w/2<=cargoBed.width/2,key);
  assert(Math.abs(z)+d/2<=cargoBed.length/2,key);
  assert(y-h/2>=-.001,key+' '+[y,h]);
  top=Math.max(top,y+h/2);
 }
 assert(top>cargoBed.wall+.18,key);
 models.add(key);
}
const paths=new Map();
let loads=0;
for(const def of [...campaign,...jobs,...incidents]){
 if(!def.steps?.some(s=>defaults.includes(s[2])))continue;
 const origin={x:0,z:0},j=createJob(def,def.steps.map(([label])=>({label,...origin})),{incidentTarget:()=>origin,suspect:origin});
 const p={...origin,tx:0,tz:0,speed:0,gear:-1},progress=fresh(),seen=[];
 let profile=null;
 function check(){
  const key=cargoVariant(carriedLoad(j,null,profile),j);
  assert.equal(!!key,!!j.cargo&&!profile&&!(sortPlan(j).length&&sortPlan(j).length===j.birSorted?.length),def.id);
  inspect(key);seen.push(profile?'Load Master':key);
 }
 check();
 while(current(j)){
  const step=current(j);
  const mission=loadMission(j);
  if(mission)profile={mission,cargo:[{}]};
  if(defaults.includes(step.kind))loads++;
  if(step.kind==='unload')profile=null;
  j.storyTasks[j.i]={done:true};
  Object.assign(j,{reverse:3,follow:20,spray:6,academyResult:{stage:4,exam:true,passed:true}});
  while(sortTarget(j)){
   const {x,z}=sortTarget(j);
   Object.assign(p,{x,z,tx:x+3,tz:z});
   assert(sortDeliver(j,p,'inside'),def.id);
   check();
  }
  assert(finish(j,p,progress,1).ok,def.id+' '+j.i);
  Object.assign(p,{x:0,z:0,tx:0,tz:0});
  check();
 }
 paths.set(def.id,seen);
 assert.equal(seen.at(-1),null,def.id);
}
for(const n of townsfolk.filter(n=>n.goal))inspect(cargoVariant(carriedLoad(null,n),null,n));
assert.deepEqual(paths.get('post'),[null,'post3','post2','post1',null]);
assert.deepEqual(paths.get('story:camilla'),[null,'poles','poles','camping',null]);
assert.deepEqual(paths.get('bos').slice(0,4),[null,'recycling1','recycling3','recycling7']);
assert.deepEqual(paths.get('story:trine').slice(1,4),['equipment','equipment','carton']);
assert.equal(paths.get('story:berit')[2],'Load Master');
assert.equal(paths.get('kvist-garden')[1],'Load Master');
console.log('Checked',paths.size,'cargo missions,',loads,'pickups,',models.size,'special models.');
