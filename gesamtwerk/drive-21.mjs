import {terrainGrip,rallyRack} from './fjord-gigafix-g1.mjs';
import {cornerBudget,gripCurvature} from './fahrwerk-02.mjs';
import {boundaryDepth,softObject,slideRig} from './explorer-flow-ex1.mjs?v=mf2';
import {climbDrive,collisionWorsens} from './offroad-rescue-or1.mjs?v=g1';
import {laneAuthority,laneBlend,laneSpeed} from './lane-assist-la1.mjs?v=g1';
import {arcadeCaps} from './flow-world-rx5.mjs';
import {shoreBlocked} from './shore-guard-rx3.mjs';
import {iceMotion} from './winter-world-ice1.mjs';
import {arcadeFreedom as freedom} from './play-quality-rx4.mjs';
import {towForces} from './tow-load-88.mjs';
import {precisionCar,arcadeReverse} from './reverse-profile-73.mjs';
import {curve as steeringCurve,rack as steeringTarget,assistMix} from './steering-09.mjs?v=town26';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),move=(x,t,n)=>x+clamp(t-x,-n,n);
export class Lightning{
constructor(){this.reset()}
reset(x=0,z=-80,yaw=Math.PI/2){Object.assign(this,{x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw,speed:0,steer:0,wheelAngle:0,pitch:0,roll:0,heave:0,slip:0,gear:1,impact:0,articulation:0,surface:'asphalt',distance:0,laneRoute:null,manualAngle:0,assistAngle:0,assistKind:null,laneAssistActive:false,laneOverride:false,limit:0,driveDemand:0,loadDynamics:null,loadStress:0,shoreBlocked:false,boundaryBlocked:false,softContact:false,sliding:false})}
step(dt,i,w){
dt=clamp(dt,0,1/30);if(!dt)return;
const precision=i.reverseProfile==='coupling'&&i.coupled===false,load=!precision&&i.coupled!==false?i.towLoad??null:null;const old={x:this.x,z:this.z,yaw:this.yaw,tx:this.tx,tz:this.tz,tyaw:this.tyaw},previous=this.speed,requested=Math.sign(i.gear??1);
if(requested===0)this.gear=0;else if(requested!==this.gear&&Math.abs(this.speed)<(precision?.055:.15)){this.speed=0;this.gear=requested}
const gas=clamp(Number(i.gas)||0,0,1),brake=clamp(Number(i.brake)||0,0,1),g=this.gear;
this.surface=w.surface?.(this.x,this.z)??(w.isRoad(this.x,this.z)?'asphalt':'grass');
const [max,grip,power]=({asphalt:[30.56,8.5,4.6],gravel:[18,5.2,4.8],grass:[11,3.5,3.5],ice:[17,1.65,3.1],packed_snow:[15,3.1,3.3]})[this.surface]??[11,3.5,3.5];
const explorer=!!i.explorer&&!precision,maneuver=!!i.maneuverAssist&&!precision,terrainAssist=!!i.offroadAssist&&!precision&&['grass','gravel'].includes(this.surface);const winter=!precision&&(this.surface==='ice'||this.surface==='packed_snow'),command=steeringCurve(i.steer),vAbs=Math.abs(this.speed);
const centering=command===0,rateSteer=centering?16:Math.max(9,18-vAbs*.22);
this.steer=move(this.steer,command,dt*rateSteer);
const targetSteering=steeringTarget(this.steer,this.speed);let a=rallyRack(targetSteering.angle,this.speed,this.surface,!!i.freeDriveBoost&&!load&&g===1&&!precision),desiredAngle=targetSteering.geometry;const laneMode=!!i.laneCenter&&g===1&&!precision&&!winter&&i.laneSupport;const assistWeight=laneMode?laneAuthority(i.steer,this.surface,i.handbrake):winter?0:i.freeDriveBoost?freedom(i.steer,this.surface,i.handbrake):1;const guide=g===1&&i.laneSupport&&assistWeight>0?w.laneGuidance?.(this,i.steer,laneMode):null;if(guide){a=laneMode?laneBlend(i.steer||0,a,guide,assistWeight,i.laneStrength??1):assistMix(i.steer||0,a,guide,(i.laneStrength??1)*assistWeight);desiredAngle=a;}else if(g!==1||!i.laneSupport||assistWeight===0)this.laneRoute=null;this.laneAssistActive=!!(laneMode&&guide&&assistWeight>.02);this.laneOverride=!!(laneMode&&assistWeight===0&&Math.abs(i.steer||0)>=.65);const alpha=wrap(this.yaw-this.tyaw),arcade=g<0&&i.reverseProfile==='arcade'&&i.coupled!==false?arcadeReverse(clamp(i.steer||0,-1,1),alpha,i.assist!==false):null;if(precision){a=clamp(i.steer||0,-1,1)*.61;desiredAngle=a}else if(arcade){a=arcade.angle;desiredAngle=a}
if(g<0&&i.assist&&!precision&&!arcade){const target=-this.steer*.54;a=clamp(Math.atan(2.65*(Math.sin(alpha)/2.6+(alpha-target)*.9)),-.7,.7);desiredAngle=a}
this.manualAngle=targetSteering.angle;this.assistAngle=precision?0:a-this.manualAngle;this.assistKind=precision?null:arcade?.assist?'reverse':guide?.kind??null;this.wheelAngle=move(this.wheelAngle,a,dt*(precision?1.6:g<0?4.5:Math.max(6,13-vAbs*.23))*(load?.rackFactor??1));
const free=!!i.flowArcade&&g===1&&!precision&&!winter,boost=i.freeDriveBoost&&g===1&&!precision?1.35:free&&i.birFlow?1.12:1;const advice=g===1&&i.laneSupport&&assistWeight>.35?w.roadAdvice?.(this):null;this.advisedSpeed=advice?.cap??null;const caps=arcadeCaps({free,bir:i.birFlow,load:!!load||Number(i.loadMass)>120,advice:advice?.cap??Infinity,guide,angle:desiredAngle,manualAngle:targetSteering.angle,grip: winter?5.8:grip});const curvature=Math.tan(this.wheelAngle)/2.65,limit=Math.min(precision?(g<0?1.35:2.2):Infinity,arcade?.cap??Infinity,caps.advice*boost,this.laneAssistActive&&assistWeight>.65?laneSpeed(guide,this.speed):Infinity,g<0?2.5:Math.min(max,(w.driveSpeedLimit?.(this.x,this.z)??w.speedLimit?.(this.x,this.z)??max)*boost,caps.turn),Math.sqrt(Math.min(caps.grip,load?.lateralCap??Infinity)/Math.max(.0001,Math.abs(Math.tan(caps.angle)/2.65))));
this.limit=limit;this.driveDemand=brake>0||i.handbrake||g===0||Math.abs(this.speed)>=limit?0:gas;
const h=w.height??(()=>0),dx=Math.sin(this.yaw),dz=Math.cos(this.yaw),slope=clamp((h(this.x+dx,this.z+dz)-h(this.x-dx,this.z-dz))/2,-.6,.6);
const speed=Math.abs(this.speed), direction=Math.sign(this.speed)||g;
// Keep winter drift, reverse, coupling and off-road recovery on their existing paths.
const cornering=!precision&&!winter&&g===1&&!(terrainAssist&&Math.abs(slope)>.12);
const budget=cornering?cornerBudget(speed,curvature,grip,load?.lateralCap,limit,gas):null;
const appliedGas=budget?budget.gas:gas;
if(budget)this.driveDemand=brake>0||i.handbrake?0:appliedGas;
if(precision){const target=g*gas*(g<0?1.35:2.2);this.speed=move(this.speed,brake>0||i.handbrake?0:target,dt*(i.handbrake?3.8:brake>0?.65+3.15*brake:gas>.01?1.25:1.7))}else if(brake>0||i.handbrake){this.speed=move(this.speed,0,(load?Math.max(.4,(i.handbrake?grip*1.15:Math.min(grip,1.1+10*brake))*load.brakeFactor+9.81*slope*direction):(i.handbrake?grip*1.15:Math.min(grip,1.1+10*brake)))*dt)}
else if(g===0||gas<.01){this.speed=move(this.speed,0,Math.max(.12,.35+.018*speed+9.81*slope*direction)*dt)}
else if(speed>limit){const rate=budget?Math.min(grip*.60,Math.max(.45,(speed-limit)*1.25)):Math.max(winter?.7:free?1.4:3,(speed-limit)*(winter?.55:free?.85:1.6));this.speed=move(this.speed,g*limit,rate*dt)}
else {const loadFactor=load?.powerFactor??1/(1+clamp(Number(i.loadMass)||0,0,750)/1400),torque=(g<0?2.8:power*boost)*appliedGas*loadFactor*(1-.5*speed/Math.max(limit,1));const drive=climbDrive(torque,slope,g,speed,appliedGas,terrainAssist);this.speed=move(this.speed,g*limit,(budget?Math.min(drive,grip*budget.reserve):drive)*dt)}
if(Math.abs(this.speed)<.025&&gas<.01)this.speed=0;
const usedCurvature=budget?gripCurvature(curvature,this.speed,budget.lateral):curvature;
const glide=winter?iceMotion({speed:this.speed,curvature,steer:this.steer,slip:this.slip,handbrake:i.handbrake,surface:this.surface,dt}):null;const yr=glide?.yawRate??this.speed*usedCurvature;this.yaw=wrap(this.yaw+yr*dt);
this.slip=glide?glide.slip:move(this.slip,clamp(-yr*this.speed*.045*(this.surface==='asphalt'?1:1.8)*terrainGrip(this.surface,this.steer,i.handbrake,this.speed,!!i.freeDriveBoost&&!load&&g===1)*(this.laneAssistActive?1-.70*assistWeight:1),-1.6,1.6),dt*9);if(Math.abs(this.speed)<.04)this.slip=0;
this.x+=(Math.sin(this.yaw)*this.speed+Math.cos(this.yaw)*this.slip)*dt;this.z+=(Math.cos(this.yaw)*this.speed-Math.sin(this.yaw)*this.slip)*dt;if(precision){Object.assign(this,precisionCar(old,this.speed*dt,this.wheelAngle));this.slip=0}
if(i.coupled!==false){const hx=this.x-2.2*Math.sin(this.yaw),hz=this.z-2.2*Math.cos(this.yaw);this.tyaw=Math.atan2(hx-this.tx,hz-this.tz);this.tx=hx-2.6*Math.sin(this.tyaw);this.tz=hz-2.6*Math.cos(this.tyaw);}
// Moving traffic may overlap an already stationary rig. Allow escape, not deeper penetration.
const overlaps=(x,z,yaw,len,r,soft=false)=>{
 const hits=new Map();
 const edge=boundaryDepth(x,z,w.bounds);if(!soft&&edge>0)hits.set('boundary',edge);
 for(const o of w.nearObstacles?.(x,z)??w.obstacles??[]){
  if(softObject(o,explorer)!==soft)continue;let depth=0;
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
const coupled=i.coupled!==false,bodyRadius=maneuver&&Math.abs(previous)<2.2?.88:1.02,carBefore=overlaps(old.x,old.z,old.yaw,2.4,bodyRadius),trailerBefore=coupled?overlaps(old.tx,old.tz,old.tyaw,1.6,bodyRadius):new Map();
const parkedDepth=(x,z,yaw)=>[-1.2,0,1.2].reduce((d,t)=>{const dx=x+Math.sin(yaw)*t-this.tx,dz=z+Math.cos(yaw)*t-this.tz,u=dx*Math.cos(this.tyaw)-dz*Math.sin(this.tyaw),v=dx*Math.sin(this.tyaw)+dz*Math.cos(this.tyaw);return d+Math.max(0,1.02-Math.hypot(Math.max(0,Math.abs(u)-.85),Math.max(0,Math.abs(v)-1.45)))},0);
const parkedHit=!coupled&&parkedDepth(this.x,this.z,this.yaw)>parkedDepth(old.x,old.z,old.yaw)+1e-7;
const gate=q=>typeof i.allowPosition==='function'&&!i.allowPosition(q.x,q.z,q.tx,q.tz),jack=q=>coupled&&g<0&&Math.abs(wrap(q.yaw-q.tyaw))>1.35&&Math.abs(wrap(q.yaw-q.tyaw))>Math.abs(alpha);
const blocked=q=>{const c=overlaps(q.x,q.z,q.yaw,2.4,bodyRadius),t=coupled?overlaps(q.tx,q.tz,q.tyaw,1.6,bodyRadius):new Map();if(maneuver){const merge=(a,b)=>new Map([...a,...[...b].map(([k,v])=>['trailer:'+k,v])]);return collisionWorsens(merge(carBefore,trailerBefore),merge(c,t),true)}return collisionWorsens(carBefore,c,explorer||terrainAssist)||collisionWorsens(trailerBefore,t,explorer||terrainAssist)};
const shore=shoreBlocked(w.shoreWet,old,this,coupled),gateHit=gate(this);this.gateBlocked=gateHit;this.shoreBlocked=shore;this.boundaryBlocked=boundaryDepth(this.x,this.z,w.bounds)>0||coupled&&boundaryDepth(this.tx,this.tz,w.bounds)>0;this.sliding=false;this.softContact=false;this.impact=Math.max(0,this.impact-dt*2);
const solid=blocked(this),fold=jack(this);
if(shore||gateHit||parkedHit||solid||fold){const slide=(explorer||maneuver)&&coupled&&!gateHit&&!parkedHit&&!fold&&!i.handbrake?slideRig(old,this,q=>!blocked(q)&&!gate(q)&&!jack(q)&&!shoreBlocked(w.shoreWet,old,q,coupled),coupled,i.steer||0):null;if(slide){Object.assign(this,slide.pose);this.speed*=Math.max(.12,slide.factor);this.slip=0;this.sliding=true;this.impact=shore||this.boundaryBlocked?0:Math.min(.09,Math.abs(previous)/50)}else{this.impact=shore||this.boundaryBlocked?0:Math.min(1,Math.abs(this.speed)/5);Object.assign(this,old);this.speed=0;this.slip=0}}
if(explorer){const soft=overlaps(this.x,this.z,this.yaw,2.4,.85,true),softTrailer=coupled?overlaps(this.tx,this.tz,this.tyaw,1.6,.85,true):new Map(),prior=overlaps(old.x,old.z,old.yaw,2.4,.85,true),priorTrailer=coupled?overlaps(old.tx,old.tz,old.tyaw,1.6,.85,true):new Map();this.softContact=soft.size+softTrailer.size>0;if([...soft.keys()].some(k=>!prior.has(k))||[...softTrailer.keys()].some(k=>!priorTrailer.has(k)))this.speed*=.90}
this.loadDynamics=towForces(load,(this.speed-previous)/dt,this.speed*this.speed*usedCurvature,this.loadStress,dt);this.loadStress=this.loadDynamics?.stress??0;
this.articulation=i.coupled===false?0:wrap(this.yaw-this.tyaw);this.distance+=Math.hypot(this.x-old.x,this.z-old.z);
this.pitch=move(this.pitch,-clamp((this.speed-previous)/dt,-12,8)*.45,dt*18);this.roll=move(this.roll,clamp(-yr*this.speed*.8,-7,7),dt*24);
this.heave=(this.surface==='ice'?.008:this.surface==='packed_snow'?.028:this.surface==='asphalt'?.015:this.surface==='gravel'?.045:.09)*Math.sin(this.distance*5)*Math.min(1,Math.abs(this.speed)/3);
}}
