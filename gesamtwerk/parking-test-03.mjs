import {ParkingDrive,stages,parkingStatus,rotateWheel,absoluteSteer} from './parking-03.mjs';
import assert from 'node:assert/strict';
const world=stage=>{const [x,z,yaw]=stage.goal;return {obstacles:[...[-24,-14,14,24].map(x=>({x,z:21,hx:3.5,hz:4})),...[-1,1].map(s=>{const a=s*(stage.width/2+.3),b=-stage.length/2-.2;return {x:x+a*Math.cos(yaw)+b*Math.sin(yaw),z:z-a*Math.sin(yaw)+b*Math.cos(yaw),hx:.11,hz:.11}})]}};
const p=new ParkingDrive(),a=[.02,-.04,.017,.02,0,.03681447321401104,.1531308093811565,-.7182181292143751];
assert(Math.abs(rotateWheel(0,Math.PI-.01,-Math.PI+.01)+.02/(Math.PI*1.5))<1e-8);
assert.equal(absoluteSteer(-63,150),1);assert.equal(absoluteSteer(63,150),-1);
for(let j=0;j<3;j++){const stage=stages[j],w=world(stage);p.reset(...stage.start);
 if(j===0){for(let k=0;k<3000&&p.tz<8.65;k++)p.step(1/60,{gear:-1,gas:.85,steer:0},w)}
 else for(const cmd of a)for(let n=0;n<101;n++)p.step(1/60,{gear:-1,gas:1,steer:j===1?cmd:-cmd},w);
 for(let n=0;n<120;n++)p.step(1/60,{gear:-1,brake:1,steer:0},w);
 assert(parkingStatus(p,stage).complete,stage.name);assert.equal(p.contacts,0);console.log(stage.name,parkingStatus(p,stage));
}
let seed=951,steps=0;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
for(let j=0;j<100;j++){p.reset();let i;for(let k=0;k<600;k++){if(k%60===0)i={gear:rand()>.7?1:-1,gas:rand(),steer:2*rand()-1,brake:rand()<.15?1:0};p.step(1/60,i,{obstacles:[]});assert(Math.abs(Math.hypot(p.x-2.2*Math.sin(p.yaw)-p.tx,p.z-2.2*Math.cos(p.yaw)-p.tz)-2.6)<1e-8);assert(Object.values(p).filter(v=>typeof v==='number').every(Number.isFinite));steps++}}
console.log('PASS',steps,'randomized parking steps');