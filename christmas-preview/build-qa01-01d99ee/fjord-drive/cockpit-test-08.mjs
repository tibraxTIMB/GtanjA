import assert from 'node:assert/strict';
import {CockpitInput,thumbSteer,pedalTarget,swipeGear} from './cockpit-input-08.mjs';
import {Lightning} from './drive-08.mjs';
const w={height:()=>0,isRoad:()=>true,obstacles:[]};let checks=0;
const check=(v,m)=>{assert(v,m);checks++};
const c=new CockpitInput(),p=new Lightning();
function step(raw){const i=c.step(1/60,raw,p.gear,p.speed);p.step(1/60,i,w);return i}
check(thumbSteer(1,180)===0,'small thumb jitter');check(thumbSteer(-100,180)>0,'left steering');check(thumbSteer(100,180)<0,'right steering');
check(pedalTarget(0,130)===.42,'soft gas');check(pedalTarget(-130,130)===1,'slide full gas');check(pedalTarget(130,130)===0,'slide release');
check(swipeGear(1,-30)===0&&swipeGear(0,-30)===-1&&swipeGear(-1,30)===0,'gear swipe');
let first=step({gas:.42});check(first.gas>0&&first.gas<.1,'soft rise');
for(let k=0;k<240;k++)step({gas:1});
const before=p.speed;check(before>8,'forward movement');
c.request(-1,p.gear,p.speed);let shifted=false;
for(let k=0;k<240;k++){const i=step({gas:1});check(i.gas===0,'no held gas during shift');if(p.gear===-1){shifted=true;check(Math.abs(p.speed)<.001,'stop before reverse') ;break}}
check(shifted,'reverse engaged');
for(let k=0;k<60;k++){const i=step({gas:1});check(i.gas===0&&p.speed===0,'held gas remains locked')}
step({gas:0});for(let k=0;k<60;k++)step({gas:.42});check(p.speed<0,'fresh gas reverses');
let i=step({gas:1,brake:1});check(i.gas===0&&i.brake>0,'brake wins');
c.clear();check(c.gas===0&&c.brake===0&&c.pending===null&&!c.interlock,'release all');
p.reset();for(let k=0;k<180;k++)step({gas:1});const speed=p.speed;c.request(0,p.gear,p.speed);i=step({gas:1});check(p.gear===0&&i.gas===0&&p.speed>0&&p.speed<speed,'neutral coasts without stopping instantly');
check(!c.request(-1,1,2,true).accepted,'manual shift blocked while moving');
let seed=312;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
for(let k=0;k<12000;k++){if(k%180===0)c.request([-1,0,1][Math.floor(rand()*3)],p.gear,p.speed);if(k%401===0)c.clear();const raw={gas:rand(),brake:rand()<.2?rand():0,steer:rand()*2-1};const j=step(raw);check(j.gas>=0&&j.gas<=1&&j.brake>=0&&j.brake<=1,'range');check(!(j.brake>.01&&j.gas>0),'mutual exclusion');check(Number.isFinite(p.speed),'finite speed')}
console.log({checks,initialShiftSpeed:before,neutralSpeed:speed,randomSteps:12000});
