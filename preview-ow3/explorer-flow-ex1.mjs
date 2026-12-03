// Explorer arcade collision policy. Hard scenery, gates and water remain solid.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const DEFAULT_BOUNDS={minX:-980,maxX:980,minZ:-350,maxZ:980};
export function poseOf(p){return Object.fromEntries(['x','z','yaw','tx','tz','tyaw'].map(k=>[k,p[k]]))}
export function finitePose(p){return !!p&&['x','z','yaw','tx','tz','tyaw'].every(k=>Number.isFinite(p[k]))}
export function boundaryDepth(x,z,b=DEFAULT_BOUNDS,margin=1.35){return Math.max(0,b.minX+margin-x,x-b.maxX+margin,b.minZ+margin-z,z-b.maxZ+margin)}
export function inBounds(p,b=DEFAULT_BOUNDS,coupled=true,margin=1.35){return finitePose(p)&&boundaryDepth(p.x,p.z,b,margin)<=1e-6&&(!coupled||boundaryDepth(p.tx,p.tz,b,margin)<=1e-6)}
export function clampRig(p,b=DEFAULT_BOUNDS,coupled=true){if(!finitePose(p))return null;const q=poseOf(p),xs=coupled?[q.x,q.tx]:[q.x],zs=coupled?[q.z,q.tz]:[q.z],m=2.5;const dx=clamp(0,b.minX+m-Math.min(...xs),b.maxX-m-Math.max(...xs)),dz=clamp(0,b.minZ+m-Math.min(...zs),b.maxZ-m-Math.max(...zs));q.x+=dx;q.z+=dz;if(coupled){q.tx+=dx;q.tz+=dz}return q}
export function softObject(o,explorer){return explorer&&['tree','verge','rail','shrub'].includes(o.kind)}
export function rigAt(old,x,z,yaw,coupled){const q={...old,x,z,yaw};if(coupled){const hx=x-2.2*Math.sin(yaw),hz=z-2.2*Math.cos(yaw);q.tyaw=Math.atan2(hx-old.tx,hz-old.tz);q.tx=hx-2.6*Math.sin(q.tyaw);q.tz=hz-2.6*Math.cos(q.tyaw)}return q}
export function slideRig(old,next,valid,coupled,steer=0){const dx=next.x-old.x,dz=next.z-old.z,d=Math.hypot(dx,dz);if(d<1e-5)return null;const dy=wrap(next.yaw-old.yaw),pref=steer>0?-1:1;
 // Keep the rig locally mobile: prefer a glancing advance, then a short pivot.
 for(const factor of [.85,.55,.28])for(const a of [0,pref*.40,-pref*.40,pref*.85,-pref*.85,pref*1.35,-pref*1.35,pref*1.57,-pref*1.57,pref*2.1,-pref*2.1]){const co=Math.cos(a),si=Math.sin(a),q=rigAt(old,old.x+(dx*co-dz*si)*factor,old.z+(dx*si+dz*co)*factor,wrap(old.yaw+dy*factor),coupled);if(valid(q))return {pose:q,factor}}
 if(Math.abs(steer)>.2){const q=rigAt(old,old.x,old.z,wrap(old.yaw+clamp(steer,-1,1)*.028),coupled);if(valid(q))return {pose:q,factor:0}}
 return null
}
