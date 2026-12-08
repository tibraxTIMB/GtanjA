// Fictional arcade game recovery, not road-safety advice.
import {climbAssist} from './fjord-gigafix-g1.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function railAllowed(d,drop){return drop>=5.5&&((Math.floor(d/5)%9+9)%9)<5}
export function climbDrive(torque,slope,g,speed,gas,assist){const gravity=9.81*slope*g,drag=.12+.0018*speed*speed;if(!assist)return Math.max(.08,torque-gravity-drag);const uphill=Math.max(0,gravity);return Math.max(.08,gas*(uphill>1.4?.85:.08),climbAssist(torque,gravity,gas,speed)-gravity-drag)}
export function trailerPitch(ballY,axleY,roll=0){const y=.43*Math.cos(roll),z=2.60;return clamp(Math.atan2(y,z)-Math.asin(clamp((ballY-axleY)/Math.hypot(y,z),-.95,.95)),-.95,.95)}
export function collisionWorsens(before,after,assist){if(!after.size)return false;if([...after.keys()].some(k=>!before.has(k)))return true;if(!assist)return [...after].some(([k,v])=>v>before.get(k)+1e-7);const sum=m=>[...m.values()].reduce((a,b)=>a+b,0);return sum(after)>sum(before)+1e-7}
export function findRescue(world,p,shoreCount,allowed=()=>true,maxDistance=85){
 const laneData=world.laneData;if(!laneData)return null;const candidates=[];
 for(const r of laneData.lanes){if(r.kind!=='road'||['bir','private','tunnel','bridge'].includes(r.roadType))continue;const n=r.lengths.at(-1);for(let d=8;d<n-6;d+=3){const a=laneData.target(r,d),b=laneData.target(r,d+2),dist=Math.hypot(a[0]-p.x,a[1]-p.z);if(dist>maxDistance||dist<3)continue;const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]),q={x:a[0],z:a[1],yaw,tx:a[0]-4.8*Math.sin(yaw),tz:a[1]-4.8*Math.cos(yaw),tyaw:yaw};candidates.push({q,score:dist+2*(1-Math.cos(yaw-p.yaw))})}}
 candidates.sort((a,b)=>a.score-b.score);
 const safe=(x,z,yaw,len)=>{const h=world.height,dx=Math.sin(yaw),dz=Math.cos(yaw);if(h&&Math.abs(h(x+dx,z+dz)-h(x-dx,z-dz))>1.2)return false;for(const k of [-len/2,0,len/2]){const X=x+dx*k,Z=z+dz*k;if(!['asphalt','gravel'].includes(world.surface(X,Z)))return false;for(const o of world.nearObstacles?.(X,Z)??world.obstacles??[]){if(Math.hypot(Math.max(0,Math.abs(X-o.x)-o.hx),Math.max(0,Math.abs(Z-o.z)-o.hz))<1.25)return false}}return true};
 for(const {q} of candidates){if(!allowed(q)||shoreCount(world.shoreWet,q,true)||!safe(q.x,q.z,q.yaw,2.4)||!safe(q.tx,q.tz,q.tyaw,1.6))continue;return q}return null
}
