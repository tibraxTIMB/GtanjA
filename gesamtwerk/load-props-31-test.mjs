import assert from 'node:assert/strict';
import {workshopProp} from './load-props-31.mjs';
import {missions} from './load-engine-22.mjs';
const reports=new Map();
for(const m of missions.slice(1,9)){
 let n=0;
 for(const item of m.items){
  const before=structuredClone(item);let meshes=0;
  const built=workshopProp(item,{},{
   mat:rgb=>rgb,
   part:(_,name,type,[x,y,z],[w,h,l],rgb)=>{
    assert([x,y,z,w,h,l,...rgb].every(Number.isFinite),name);
    assert(w>0&&h>0&&l>0,name);
    assert(Math.abs(x)+w/2<item.w/2+.0001,name);
    assert(Math.abs(z)+l/2<item.l/2+.0001,name);
    assert(y-h/2>-.0001&&y+h/2<item.h+.0001,name);meshes++;
   }
  });
  assert.deepEqual(item,before);
  if(item.id==='twig'){assert(!built);continue}
  assert(built&&meshes>0&&meshes<=14,item.id);
  n+=meshes
 }
 reports.set(m.id,n)
}
assert.equal(reports.size,8);
console.log('Workshop meshes per mission',Object.fromEntries(reports));
