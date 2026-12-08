import assert from 'node:assert/strict';
import {ParkingDrive} from './parking-academy-37.mjs';
const w={obstacles:[]},dt=1/60;
for(const gear of [1,-1]){
 for(const exam of [false,true]){
  const p=new ParkingDrive();p.reset(0,0,0);p.workSpeed=true;p.exam=exam;
  let max=0;for(let i=0;i<240;i++){p.step(dt,{gear,gas:1,brake:0,steer:0},w);max=Math.max(max,Math.abs(p.speed));assert(Math.abs(p.speed)<=12/3.6+1e-8);}
  assert(Math.abs(max-(exam?(gear<0?1.35:2.2):(gear<0?9:12)/3.6))<1e-8);
  for(let i=0;i<150;i++)p.step(dt,{gear,gas:0,brake:1,steer:0},w);assert(Math.abs(p.speed)<.055);
  assert.equal(p.contacts,0);
 }
}
const p=new ParkingDrive();p.reset(0,0,0);p.workSpeed=true;for(let i=0;i<300;i++)p.step(dt,{gear:1,gas:1,steer:0}, {obstacles:[{x:0,z:7,hx:2,hz:.2}]});assert(p.contacts>0);assert.equal(p.speed,0);
console.log('BC205 12 KM/H, EXAM LIMIT AND COLLISION PASS');
