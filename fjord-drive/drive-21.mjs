import {towForces} from './tow-load-88.mjs';
import {precisionCar,arcadeReverse} from './reverse-profile-73.mjs';
import {curve as steeringCurve,rack as steeringTarget,assistMix} from './steering-09.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),move=(x,t,n)=>x+clamp(t-x,-n,n);
export class Lightning{
constructor(){this.reset()}
reset(x=0,z=-80,yaw=Math.PI/2){Object.assign(this,{x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw,speed:0,steer:0,wheelAngle:0,pitch:0,roll:0,heave:0,slip:0,gear:1,impact:0,articulation:0,surface:'asphalt',distance:0,laneRoute:null,manualAngle:0,assistAngle:0,assistKind:null,limit:0,driveDemand:0,loadDynamics:null,loadStress:0})}
step(dt,i,w){
dt=clamp(dt,0,1/30);if(!dt)return;
const precision=i.reverseProfile==='coupling'&&i.coupled===false,load=!precision&&i.coupled!==false?i.towLoad??null:null;const old={x:this.x,z:this.z,yaw:this.yaw,tx:this.tx,tz:this.tz,tyaw:this.tyaw},previous=this.speed,requested=Math.sign(i.gear??1);
if(requested===0)this.gear=0;else if(requested!==this.gear&&Math.abs(this.speed)<(precision?.055:.15)){this.speed=0;this.gear=requested}
const gas=clamp(Number(i.gas)||0,0,1),brake=clamp(Number(i.brake)||0,0,1),g=this.gear;
this.surface=w.surface?.(this.x,this.z)??(w.isRoad(this.x,this.z)?'asphalt':'grass');
const [max,grip,power]=({asphalt:[30.56,8.5,4.6],gravel:[18,5.2,4.8],grass:[11,3.5,3.5]})[this.surface]??[11,3.5,3.5];
const command=steeringCurve(i.steer),vAbs=Math.abs(this.speed);
const centering=command===0,rateSteer=centering?16:Math.max(9,18-vAbs*.22);
this.steer=move(this.steer,command,dt*rateSteer);
const targetSteering=steeringTarget(this.steer,this.speed);let a=targetSteering.angle,desiredAngle=targetSteering.geometry;const guide=g===1&&i.laneSupport?w.laneGuidance?.(this,i.steer):null;if(guide){a=assistMix(i.steer||0,a,guide,i.laneStrength??1);desiredAngle=a;}else if(g!==1||!i.laneSupport)this.laneRoute=null;const alpha=wrap(this.yaw-this.tyaw),arcade=g<0&&i.reverseProfile==='arcade'&&i.coupled!==false?arcadeReverse(clamp(i.steer||0,-1,1),alpha,i.assist!==false):null;if(precision){a=clamp(i.steer||0,-1,1)*.61;desiredAngle=a}else if(arcade){a=arcade.angle;desiredAngle=a}
if(g<0&&i.assist&&!precision&&!arcade){const target=-this.steer*.54;a=clamp(Math.atan(2.65*(Math.sin(alpha)/2.6+(alpha-target)*.9)),-.7,.7);desiredAngle=a}
this.manualAngle=targetSteering.angle;this.assistAngle=precision?0:a-this.manualAngle;this.assistKind=precision?null:arcade?.assist?'reverse':guide?.kind??null;this.wheelAngle=move(this.wheelAngle,a,dt*(precision?1.6:g<0?4.5:Math.max(6,13-vAbs*.23))*(load?.rackFactor??1));
const advice=g===1&&i.laneSupport?w.roadAdvice?.(this):null;this.advisedSpeed=advice?.cap??null;const curvature=Math.tan(this.wheelAngle)/2.65,limit=Math.min(precision?(g<0?1.35:2.2):Infinity,arcade?.cap??Infinity,advice?.cap??Infinity,g<0?2.5:Math.min(max,w.driveSpeedLimit?.(this.x,this.z)??w.speedLimit?.(this.x,this.z)??max,guide&&guide.kind!=='road'?8.3:Infinity),Math.sqrt(Math.min(grip,load?.lateralCap??Infinity)/Math.max(.0001,Math.abs(Math.tan(desiredAngle)/2.65))));
this.limit=limit;this.driveDemand=brake>0||i.handbrake||g===0||Math.abs(this.speed)>=limit?0:gas;
const h=w.height??(()=>0),dx=Math.sin(this.yaw),dz=Math.cos(this.yaw),slope=clamp((h(this.x+dx,this.z+dz)-h(this.x-dx,this.z-dz))/2,-.6,.6);
const speed=Math.abs(this.speed), direction=Math.sign(this.speed)||g;
// Combined longitudinal/lateral grip budget, forward driving only.
const cornering=!precision&&g===1, lateralCap=Math.min(grip,load?.lateralCap??Infinity), lateralUse=clamp(speed*speed*Math.abs(curvature)/Math.max(.1,lateralCap),0,1), reserve=Math.sqrt(Math.max(0,1-lateralUse*lateralUse));
const approach=clamp((limit-speed)/Math.max(1.8,limit*.18),0,1), appliedGas=cornering?gas*Math.min(1,approach*1.15)*(.25+.75*reserve):gas;
if(cornering)this.driveDemand=brake>0||i.handbrake?0:appliedGas;
if(precision){const target=g*gas*(g<0?1.35:2.2);this.speed=move(this.speed,brake>0||i.handbrake?0:target,dt*(i.handbrake?3.8:brake>0?.65+3.15*brake:gas>.01?1.25:1.7))}else if(brake>0||i.handbrake){this.speed=move(this.speed,0,(load?Math.max(.4,(i.handbrake?grip*1.15:Math.min(grip,1.1+10*brake))*load.brakeFactor+9.81*slope*direction):(i.handbrake?grip*1.15:Math.min(grip,1.1+10*brake)))*dt)}
else if(cornering&&speed>limit+.15){this.speed=move(this.speed,g*limit,Math.min(grip*.60,Math.max(.45,(speed-limit)*1.25))*dt)}
else if(g===0||gas<.01){this.speed=move(this.speed,0,Math.max(.12,.35+.018*speed+9.81*slope*direction)*dt)}
else if(speed>limit){this.speed=move(this.speed,g*limit,Math.max(3,(speed-limit)*1.6)*dt)}
else {const loadFactor=load?.powerFactor??1/(1+clamp(Number(i.loadMass)||0,0,750)/1400),torque=(g<0?2.8:power)*appliedGas*loadFactor*(1-.5*speed/Math.max(limit,1));const drive=torque-9.81*slope*g-.12-.0018*speed*speed;this.speed=cornering?clamp(this.speed+clamp(drive,-grip*.6,grip*reserve)*dt,0,limit):move(this.speed,g*limit,Math.max(.08,drive)*dt)}
if(Math.abs(this.speed)<.025&&gas<.01)this.speed=0;
// Limit achieved yaw to available road/load grip.
const usedCurvature=cornering?clamp(curvature,-lateralCap/Math.max(1,this.speed*this.speed),lateralCap/Math.max(1,this.speed*this.speed)):curvature;
const yr=this.speed*usedCurvature;this.yaw=wrap(this.yaw+yr*dt);
this.slip=move(this.slip,clamp(-yr*this.speed*(cornering?({asphalt:.032,gravel:.075,grass:.115}[this.surface]??.115):.045*(this.surface==='asphalt'?1:1.8)),-1.6,1.6),dt*(cornering?(this.surface==='asphalt'?12:7):9));
this.x+=(Math.sin(this.yaw)*this.speed+Math.cos(this.yaw)*this.slip)*dt;this.z+=(Math.cos(this.yaw)*this.speed-Math.sin(this.yaw)*this.slip)*dt;if(precision){Object.assign(this,precisionCar(old,this.speed*dt,this.wheelAngle));this.slip=0}
if(i.coupled!==false){const hx=this.x-2.2*Math.sin(this.yaw),hz=this.z-2.2*Math.cos(this.yaw);this.tyaw=Math.atan2(hx-this.tx,hz-this.tz);this.tx=hx-2.6*Math.sin(this.tyaw);this.tz=hz-2.6*Math.cos(this.tyaw);}
// Moving traffic may overlap an already stationary rig. Allow escape, not deeper penetration.
const overlaps=(x,z,yaw,len,r)=>{
 const hits=new Map();
 if(Math.abs(x)>980||z< -350||z>980)hits.set('boundary',1+Math.max(0,Math.abs(x)-980,-350-z,z-980));
 for(const o of w.nearObstacles?.(x,z)??w.obstacles??[]){
  let depth=0;
  const obb=o.obb,rotated=Array.isArray(obb)&&obb.length===3&&obb.every(Number.isFinite)&&obb[1]>0&&obb[2]>0;
  const c=rotated?Math.cos(obb[0]):1,s=rotated?Math.sin(obb[0]):0,hw=rotated?obb[1]:o.hx,hl=rotated?obb[2]:o.hz;
  for(const t of [-len/2,0,len/2]){
   const x0=x+Math.sin(yaw)*t-o.x,z0=z+Math.cos(yaw)*t-o.z;
   const dx=Math.abs(x0*c-z0*s)-hw,dz=Math.abs(x0*s+z0*c)-hl;
   const d=Math.hypot(Math.max(0,dx),Math.max(0,dz))+Math.min(0,Math.max(dx,dz));
   depth+=Math.max(0,r-d);
  }
  if(depth>0)hits.set([o.x,o.z,o.hx,o.hz].join(','),depth);
 }
 return hits;
};
const carAfter=overlaps(this.x,this.z,this.yaw,2.4,1.02),trailerAfter=i.coupled===false?new Map():overlaps(this.tx,this.tz,this.tyaw,1.6,1.02);
const parkedDepth=(x,z,yaw)=>[-1.2,0,1.2].reduce((d,t)=>{const dx=x+Math.sin(yaw)*t-this.tx,dz=z+Math.cos(yaw)*t-this.tz,u=dx*Math.cos(this.tyaw)-dz*Math.sin(this.tyaw),v=dx*Math.sin(this.tyaw)+dz*Math.cos(this.tyaw);return d+Math.max(0,1.02-Math.hypot(Math.max(0,Math.abs(u)-.85),Math.max(0,Math.abs(v)-1.45)))},0);
const parkedHit=i.coupled===false&&parkedDepth(this.x,this.z,this.yaw)>parkedDepth(old.x,old.z,old.yaw)+1e-7;
const gateHit=typeof i.allowPosition==='function'&&!i.allowPosition(this.x,this.z,this.tx,this.tz);this.gateBlocked=gateHit;
const worsens=(after,x,z,yaw,len,r)=>{
 if(!after.size)return false;
 const before=overlaps(x,z,yaw,len,r);
 return [...after].some(([key,depth])=>!before.has(key)||depth>before.get(key)+1e-7);
};
const next=wrap(this.yaw-this.tyaw);this.impact=Math.max(0,this.impact-dt*2);
if(gateHit||parkedHit||worsens(carAfter,old.x,old.z,old.yaw,2.4,1.02)||worsens(trailerAfter,old.tx,old.tz,old.tyaw,1.6,1.02)||(i.coupled!==false&&g<0&&Math.abs(next)>1.35&&Math.abs(next)>Math.abs(alpha))){this.impact=Math.min(1,Math.abs(this.speed)/5);Object.assign(this,old);this.speed=0;this.slip=0}
this.loadDynamics=towForces(load,(this.speed-previous)/dt,this.speed*this.speed*usedCurvature,this.loadStress,dt);this.loadStress=this.loadDynamics?.stress??0;
this.articulation=i.coupled===false?0:wrap(this.yaw-this.tyaw);this.distance+=Math.hypot(this.x-old.x,this.z-old.z);
this.pitch=move(this.pitch,-clamp((this.speed-previous)/dt,-12,8)*.45,dt*18);this.roll=move(this.roll,clamp(-yr*this.speed*.8,-7,7),dt*24);
this.heave=(this.surface==='asphalt'?.015:this.surface==='gravel'?.045:.09)*Math.sin(this.distance*5)*Math.min(1,Math.abs(this.speed)/3);
}}
