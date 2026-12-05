import assert from 'node:assert/strict';import {rectangle,penetration,safeTransition,ringPriority,givesWay,desiredSpeed} from './traffic-flow-41.mjs';
const spec={w:1.8,l:4.3,cap:12},car=(x,z,yaw,rank=1)=>({x,z,yaw,rank,spec,speed:3,d:0,gap:6,temperament:1,route:{}});
assert(penetration(rectangle(0,0,0,2,4),rectangle(0,3,0,2,4))>0);
assert.equal(penetration(rectangle(0,0,0,2,4),rectangle(3,0,0,2,4)),0);
const stationary=[rectangle(0,4,0,2,4)];assert(!safeTransition([rectangle(0,-1,0,2,4)],[rectangle(0,1,0,2,4)],[stationary]));assert(safeTransition([rectangle(0,2,0,2,4)],[rectangle(0,1,0,2,4)],[stationary]));
assert(ringPriority(car(24,0,0)));assert(givesWay(car(31,0,-Math.PI/2,0),car(24,0,0,10)));assert(!givesWay(car(24,0,0,10),car(31,0,-Math.PI/2,0)));
const a=car(0,0,0),point=(r,d)=>[r.x??0,(r.z??0)+d],b=car(0,8,0,2);b.speed=0;b.route={z:8};assert(desiredSpeed(a,[b],point,12).speed<6);const oncoming=car(4,8,Math.PI,2);oncoming.route={x:4,z:8};assert.equal(desiredSpeed(a,[oncoming],point,12).reason,'open');
let seed=219;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;for(let i=0;i<4000;i++){const a=rectangle(rand()*6,rand()*6,rand()*6,1.8,4),b=rectangle(rand()*6,rand()*6,rand()*6,2,5);assert(Math.abs(penetration(a,b)-penetration(b,a))<1e-9)}