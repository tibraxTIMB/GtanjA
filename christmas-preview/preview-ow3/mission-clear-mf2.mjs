import {inBounds,softObject} from './explorer-flow-ex1.mjs';
import {meaningfulRelease,gradeOK} from './quality-flow-q1.mjs';
export function birZone(s){if(!s||!Number.isFinite(s.x+s.z)||!s.id)return null;return {x:s.x,z:s.z<-100?-129:-71,shape:'rect',width:13.8,length:20,yaw:0}}
export function stationApproach(s){const z=birZone(s);return z?{...s,x:z.x,z:z.z,station:s.id}:s}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function rigInRecoveryArea(q,inside){
 for(const [x,z,yaw,halfWidth,halfLength] of [[q.x,q.z,q.yaw,1.08,2.09],[q.tx,q.tz,q.tyaw,1.15,1.52]]){
  if(![x,z,yaw].every(Number.isFinite)||!inside(x,z))return false;
  const a=Math.cos(yaw),b=Math.sin(yaw);
  for(const s of [-1,1])for(const t of [-1,1])if(!inside(x+s*halfWidth*a+t*halfLength*b,z-s*halfWidth*b+t*halfLength*a))return false;
 }
 return true;
}
export function releasePose(world,p,wet,allowed=()=>true,soft=true,maxDistance=12){const b=world.bounds,obs=(x,z)=>world.nearObstacles?.(x,z)??world.obstacles??[],safe=(q)=>{if(!inBounds(q,b,true,1.5)||!allowed(q)||wet(q)||!meaningfulRelease(p,q)||!gradeOK(world.height,q))return false;for(const [x,z,yaw,len] of [[q.x,q.z,q.yaw,1.2],[q.tx,q.tz,q.tyaw,.8]])for(const t of [-len,0,len]){const X=x+Math.sin(yaw)*t,Z=z+Math.cos(yaw)*t;for(const o of obs(X,Z)){if(softObject(o,soft))continue;if(Math.hypot(Math.max(0,Math.abs(X-o.x)-o.hx),Math.max(0,Math.abs(Z-o.z)-o.hz))<1.10)return false}}return true};
 let best=null;for(const d of [0,1.5,3,4.5,6,9,12,16,20,24].filter(d=>d<=maxDistance)){for(let j=0;j<(d?16:1);j++){const a=p.yaw+j*Math.PI/8,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;for(const k of [0,1,-1,2,-2,3,-3,4]){const yaw=wrap(p.yaw+k*Math.PI/4),q={x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw};if(!safe(q))continue;const score=d+Math.abs(k)*.9+Math.hypot(q.tx-p.tx,q.tz-p.tz)*.2;if(!best||score<best.score)best={q,score}}}if(best&&d>best.score+2)break}return best?.q??null}
export function stuckSeconds(value,dt,gas,distance,speed){if(distance>.035||Math.abs(speed)>.70)return Math.max(0,value-dt*3);if(gas>.22&&distance<.025&&Math.abs(speed)<.45)return Math.min(8,value+dt);return value>=.8?value:Math.max(0,value-dt)}


// A steady rear view while the rig is actually moving backwards.
// Two thresholds keep the HUD from flickering when the player feathers the pedal.
export function rearSightline(previous,{speed,active=true}={}){
 return active&&Number.isFinite(speed)&&speed<-(previous ? .06 : .20);
}
