import {curve as steeringCurve,rack as steeringTarget,assistMix} from './steering-09.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),move=(x,t,n)=>x+clamp(t-x,-n,n);
export class Lightning{
constructor(){this.reset()}
reset(x=0,z=-80,yaw=Math.PI/2){Object.assign(this,{x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw,speed:0,steer:0,wheelAngle:0,pitch:0,roll:0,heave:0,slip:0,gear:1,impact:0,articulation:0,surface:'asphalt',distance:0,laneRoute:null,manualAngle:0,assistAngle:0,assistKind:null,limit:0,driveDemand:0})}
step(dt,i,w){
dt=clamp(dt,0,1/30);if(!dt)return;
const old={x:this.x,z:this.z,yaw:this.yaw,tx:this.tx,tz:this.tz,tyaw:this.tyaw},previous=this.speed,requested=Math.sign(i.gear??1);
if(requested===0)this.gear=0;else if(requested!==this.gear&&Math.abs(this.speed)<.15){this.speed=0;this.gear=requested}
const gas=clamp(Number(i.gas)||0,0,1),brake=clamp(Number(i.brake)||0,0,1),g=this.gear;
this.surface=w.surface?.(this.x,this.z)??(w.isRoad(this.x,this.z)?'asphalt':'grass');
const [max,grip,power]=({asphalt:[30.56,8.5,4.6],gravel:[18,5.2,4.8],grass:[11,3.5,3.5]})[this.surface]??[11,3.5,3.5];
const command=steeringCurve(i.steer),vAbs=Math.abs(this.speed);
const centering=command===0,rateSteer=centering?16:Math.max(9,18-vAbs*.22);
this.steer=move(this.steer,command,dt*rateSteer);
const targetSteering=steeringTarget(this.steer,this.speed);let a=targetSteering.angle,desiredAngle=targetSteering.geometry;const guide=g===1&&i.laneSupport?w.laneGuidance?.(this,i.steer):null;if(guide){a=assistMix(i.steer||0,a,guide,i.laneStrength??1);desiredAngle=a;}else if(g!==1||!i.laneSupport)this.laneRoute=null;const alpha=wrap(this.yaw-this.tyaw);
if(g<0&&i.assist){const target=-this.steer*.54;a=clamp(Math.atan(2.65*(Math.sin(alpha)/2.6+(alpha-target)*.9)),-.7,.7);desiredAngle=a}
this.manualAngle=targetSteering.angle;this.assistAngle=a-this.manualAngle;this.assistKind=guide?.kind??null;this.wheelAngle=move(this.wheelAngle,a,dt*(g<0?7:Math.max(6,13-vAbs*.23)));
const curvature=Math.tan(this.wheelAngle)/2.65,limit=Math.min(g<0?2.5:Math.min(max,w.speedLimit?.(this.x,this.z)??max,guide&&guide.kind!=='road'?8.3:Infinity,guide?.recommended??Infinity),Math.sqrt(grip/Math.max(.0001,Math.abs(Math.tan(desiredAngle)/2.65))));
this.limit=limit;this.curveLimit=Number.isFinite(guide?.recommended)?guide.recommended:null;this.driveDemand=brake>0||i.handbrake||g===0||Math.abs(this.speed)>=limit?0:gas;
const h=w.height??(()=>0),dx=Math.sin(this.yaw),dz=Math.cos(this.yaw),slope=clamp((h(this.x+dx,this.z+dz)-h(this.x-dx,this.z-dz))/2,-.6,.6);
const speed=Math.abs(this.speed), direction=Math.sign(this.speed)||g;
if(brake>0||i.handbrake){this.speed=move(this.speed,0,(i.handbrake?14:2+12*brake)*dt)}
else if(g===0||gas<.01){const drag=.48+.023*speed+.0022*speed*speed;const slopeForce=g===0||gas<.01?9.81*slope*direction:0;this.speed=move(this.speed,0,Math.max(.16,drag+slopeForce)*dt)}
else if(speed>limit){this.speed=move(this.speed,g*limit,Math.max(3,(speed-limit)*1.6)*dt)}
else {const torque=(g<0?2.8:power)*gas*(1-.5*speed/Math.max(limit,1));const drive=Math.max(.2,torque-9.81*slope*g-.15-.0014*speed*speed);this.speed=move(this.speed,g*limit,drive*dt)}
if(Math.abs(this.speed)<.025&&gas<.01)this.speed=0;
const yr=this.speed*curvature;this.yaw=wrap(this.yaw+yr*dt);
this.slip=move(this.slip,clamp(-yr*this.speed*.045*(this.surface==='asphalt'?1:1.8),-1.6,1.6),dt*9);
this.x+=(Math.sin(this.yaw)*this.speed+Math.cos(this.yaw)*this.slip)*dt;this.z+=(Math.cos(this.yaw)*this.speed-Math.sin(this.yaw)*this.slip)*dt;
const hx=this.x-2.2*Math.sin(this.yaw),hz=this.z-2.2*Math.cos(this.yaw);this.tyaw=Math.atan2(hx-this.tx,hz-this.tz);this.tx=hx-2.6*Math.sin(this.tyaw);this.tz=hz-2.6*Math.cos(this.tyaw);
const hit=(x,z,yaw,len,r)=>Math.abs(x)>980||z< -350||z>980||(w.nearObstacles?.(x,z)??w.obstacles??[]).some(o=>[-len/2,0,len/2].some(t=>Math.hypot(Math.max(0,Math.abs(x+Math.sin(yaw)*t-o.x)-o.hx),Math.max(0,Math.abs(z+Math.cos(yaw)*t-o.z)-o.hz))<r));
const next=wrap(this.yaw-this.tyaw);this.impact=Math.max(0,this.impact-dt*2);
if(hit(this.x,this.z,this.yaw,2.4,1.02)||hit(this.tx,this.tz,this.tyaw,1.6,1.02)||(g<0&&Math.abs(next)>1.35&&Math.abs(next)>Math.abs(alpha))){this.impact=Math.min(1,Math.abs(this.speed)/5);Object.assign(this,old);this.speed=0;this.slip=0}
this.articulation=wrap(this.yaw-this.tyaw);this.distance+=Math.hypot(this.x-old.x,this.z-old.z);
this.pitch=move(this.pitch,-clamp((this.speed-previous)/dt,-12,8)*.45,dt*18);this.roll=move(this.roll,clamp(-yr*this.speed*.8,-7,7),dt*24);
this.heave=(this.surface==='asphalt'?.015:this.surface==='gravel'?.045:.09)*Math.sin(this.distance*5)*Math.min(1,Math.abs(this.speed)/3);
}}
