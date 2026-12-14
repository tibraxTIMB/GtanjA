import assert from 'node:assert/strict';
import {Lightning} from './drive-21.mjs';
import {AutoGear} from './auto-gear-84.mjs';
const world=surface=>({surface:()=>surface,height:()=>0,isRoad:()=>surface==='asphalt',obstacles:[]});
const tick=(p,w,u,n)=>{for(let j=0;j<n;j++){p.step(1/60,{gear:1,coupled:false,...u},w);assert(Number.isFinite(p.speed+p.x+p.z+p.yaw+p.slip));}};
for(const surface of ['asphalt','gravel','grass']){
 const w=world(surface),p=new Lightning();p.reset(0,0,0);
 tick(p,w,{gas:1,steer:0},360);const straight=p.speed;
 tick(p,w,{gas:1,steer:.8},90);assert(p.speed<straight,surface+' corner slows');
 const cap={asphalt:8.5,gravel:5.2,grass:3.5}[surface];
 for(let j=0;j<90;j++){const yaw=p.yaw;p.step(1/60,{gear:1,gas:.6,steer:.8,coupled:false},w);const delta=Math.atan2(Math.sin(p.yaw-yaw),Math.cos(p.yaw-yaw));assert(Math.abs(delta)*60*Math.abs(p.speed)<=cap+1e-7,surface+' yaw grip');}
 const coast=new Lightning();coast.reset(0,0,0);coast.speed=8;tick(coast,w,{gas:0,steer:0},60);assert(coast.speed<8&&coast.speed>0);
}
const w=world('asphalt'),low=new Lightning(),high=new Lightning();low.reset(0,0,0);high.reset(0,0,0);tick(low,w,{gas:.25,steer:0},120);tick(high,w,{gas:.8,steer:0},120);assert(high.speed>low.speed&&low.speed>0);
const a=new AutoGear();a.step({brake:1},1,3);assert.equal(a.step({brake:1},1,0).gear,1);a.step({},1,0);assert.equal(a.step({brake:1},1,0).gear,-1);
