import assert from 'node:assert/strict';
import {curve,rack,assistMix,fixedInput,predictCorridor} from './steering-09.mjs';
import {Lightning} from './drive-09.mjs';
import {Lightning as OldDrive} from './drive-08.mjs';
const w={height:()=>0,isRoad:()=>true,obstacles:[]};let checks=0;const check=(v,m)=>{assert(v,m);checks++};
for(const mode of ['wheel','arc','slider','absolute'])for(const width of [120,180,220]){check(fixedInput(width/2,40,width,120,mode)===0,'fixed centre');check(fixedInput(0,40,width,120,mode)>0,'left');check(fixedInput(width,40,width,120,mode)<0,'right')}
let prev=0;for(let n=0;n<=1000;n++){const u=n/1000,v=curve(u);check(v>=prev-1e-12&&v<=1,'monotone');check(Math.abs(v+curve(-u))<1e-12,'symmetry');prev=v}
check(curve(.02)===0&&curve(.04)>0,'one deadzone');check(assistMix(1,.31,{kind:'ring',angle:-.18},1)===.31,'full manual override');check(assistMix(0,0,{kind:'ring',angle:.2},1)>.15,'centred curve aid');
function settle(Drive,raw,speed){const p=new Drive();p.speed=speed;const q=new Drive();q.speed=speed;for(let i=0;i<300;i++)q.step(1/60,{gear:1,steer:raw,gas:0},w); // equilibrium at rest is not road-speed reference; use fixed speed each step
 const q2=new Drive();for(let i=0;i<120;i++){q2.speed=speed;q2.step(1/60,{gear:1,steer:raw,gas:0},w)}const target=q2.wheelAngle;
 for(let i=1;i<=60;i++){p.speed=speed;p.step(1/60,{gear:1,steer:raw,gas:0},w);if(Math.abs(p.wheelAngle-target)<=Math.abs(target)*.10)return i*1000/60}return Infinity}
const response=[];for(const speed of [0,5,18])for(const raw of [.35,1]){const old=settle(OldDrive,raw,speed),now=settle(Lightning,raw,speed);check(now<=old,'response improves');response.push({speed,raw,oldMs:Math.round(old),newMs:Math.round(now)})}
let p=new Lightning();for(let i=0;i<60;i++)p.step(1/60,{gear:1,steer:1},w);for(let i=0;i<12;i++)p.step(1/60,{gear:1,steer:0},w);check(Math.abs(p.wheelAngle)<.005,'release centres');
for(const reverse of [false,true])for(const angle of [-.5,0,.5]){p.reset(0,0,0);p.wheelAngle=angle;const lines=predictCorridor(p,reverse,18);check(lines.car.length===19&&lines.trailer.length===19,'path count');for(const arr of [lines.car,lines.trailer])for(const pair of arr){check(pair.flat().every(Number.isFinite),'finite path');check(Math.abs(Math.hypot(pair[0][0]-pair[1][0],pair[0][1]-pair[1][1])-2.04)<1e-8,'width')}}
console.log({checks,response});
