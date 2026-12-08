import assert from 'node:assert/strict';
import {facilities,world,facilityRoad,facilityTargets,makeFacilityGrade} from './city-sites-27.mjs';
import {makeNetwork,waterInfo,destinations} from './town-plan-19.mjs';

const net=makeNetwork(), grade=makeFacilityGrade(net);
const ids='home fuel build trailer wash repair garden cafe police fire bus camp slip hall contract saw furniture reuse post golf'.split(' ');
assert.deepEqual(facilities.map(s=>s.id).sort(),ids.sort(),'Town facilities must include Golfklubben and all existing sites');
for(const s of facilities){
 assert(net.nearest(s.ax,s.az).d<1,s.id+' access joins an existing road');
 assert(facilityRoad(s.stop.x,s.stop.z),s.id+' stop is on its lot or access');
 assert(!s.goal||[...destinations,...facilityTargets].some(t=>t.label===s.goal),s.id+' destination exists');
 for(let u=-s.w/2;u<=s.w/2;u+=2)for(let v=-s.d/2;v<=s.d/2;v+=2){
  const [x,z]=world(s,u,v),q=net.nearest(x,z);
  assert(waterInfo(x,z)>=1,s.id+' lot stays dry');
  assert(!q||q.d>=q.s.w/2+.05,s.id+' lot stays clear of the road');
  assert(Number.isFinite(grade(x,z,net.terrain(x,z))),s.id+' grade is finite');
 }
}
const golf=facilityTargets.find(t=>t.facilityId==='golf');
assert(golf?.parking?.length>0&&facilityRoad(golf.x,golf.z),'Golfklubben has a marked parking target on its lot');
console.log('All '+facilities.length+' facility plots, access points, grade samples and destinations passed');
