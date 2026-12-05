import {Lightning} from './physics-204.mjs';
import assert from 'node:assert/strict';
const flat={height:()=>0,isRoad:()=>true,obstacles:[]};
const run=(p,i,n,w=flat)=>{for(let k=0;k<n;k++)p.step(1/60,i,w);return p};
const f=run(new Lightning(),{gear:1,gas:1},600),r=run(new Lightning(),{gear:-1,gas:1},600),n=run(new Lightning(),{gear:0,gas:1},600),l=run(new Lightning(),{gear:1,gas:1,steer:1},60),rr=run(new Lightning(),{gear:1,gas:1,steer:-1},60),c=run(new Lightning(),{gear:1,gas:1,steer:1},600),a=run(new Lightning(),{gear:-1,gas:.65,steer:.7,assist:true},600),hit=run(new Lightning(),{gear:1,gas:1},300,{...flat,obstacles:[{x:10,z:-80,hx:1,hz:5}]}),grass=run(new Lightning(),{gear:1,gas:1},600,{...flat,surface:()=> 'grass'});
console.log({forwardKmh:f.speed*3.6,reverseKmh:r.speed*3.6,neutral:n.speed,leftZ:l.z,rightZ:rr.z,cornerKmh:c.speed*3.6,assistedReverseMeters:a.distance,assistedAngle:a.articulation,collisionX:hit.x,grassKmh:grass.speed*3.6});
assert(f.speed>20&&f.speed<=30.56,'forward');assert(r.speed< -3&&r.speed>=-3.33,'reverse');assert(n.speed===0,'neutral');assert(l.z< -80&&rr.z> -80,'steer');assert(c.speed<15,'corner');assert(Math.abs(a.articulation)<1.2&&a.distance>10,'assist');assert(hit.x<8&&Math.abs(hit.speed)<.3,'collision');assert(grass.speed<=11,'grass');
f.step(1/60,{gear:-1,gas:1},flat);assert(f.gear===1,'gear interlock');run(f,{gear:1,brake:1},240);assert(f.speed===0,'brake');
let seed=42,rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
let count=0;for(let j=0;j<200;j++){const p=new Lightning();let i={gear:1,gas:1};for(let k=0;k<600;k++){if(k%60===0)i={gear:rand()<.5?1:-1,gas:rand(),brake:rand()<.25?rand():0,steer:2*rand()-1,assist:j%2===0};p.step(1/60,i,flat);assert(Object.values(p).filter(v=>typeof v==='number').every(Number.isFinite),'finite');assert(Math.abs(Math.hypot(p.x-2.2*Math.sin(p.yaw)-p.tx,p.z-2.2*Math.cos(p.yaw)-p.tz)-2.6)<1e-8,'hitch');count++}}
console.log('PASS '+count+' randomized steps');
import {dragCommand,steeringCurve,steeringTarget} from './steering-204.mjs';
assert(steeringCurve(.04)===0,'dead zone');assert(steeringCurve(-.04)===0,'negative dead zone');
assert(Math.abs(steeringCurve(.1))<.025,'small correction');
assert(steeringCurve(1)===1,'full steering');
assert(dragCommand(0,0,140)===0,'initial contact neutral');
assert(dragCommand(0,-40,140)>0,'left drag');
assert(dragCommand(0,40,140)<0,'right drag');
assert(Math.abs(dragCommand(0,40,140,.75))<Math.abs(dragCommand(0,40,140,1.35)),'profile response');
for(const v of [0,3,10,22.22,30.56]){const st=steeringTarget(1,v);assert(v*v*Math.abs(Math.tan(st.angle))/2.65<=5.200001,'lateral grip cap')}
const precision=new Lightning();precision.speed=22.22;run(precision,{gear:1,gas:1,steer:.1},60);assert(Math.abs(precision.yaw-Math.PI/2)<.05,'high speed precision');
run(precision,{gear:1,gas:1,steer:0},60);assert(Math.abs(precision.steer)<.00001&&Math.abs(precision.wheelAngle)<.00001,'self centering');
console.log('PASS precision steering checks');
