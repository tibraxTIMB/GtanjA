// Conservative mechanical envelopes for the game; not a certified component model.
export const G=Object.freeze({ball:430,radius:25,headRadius:43,rear:228,tubeRadius:37,underside:24,pitch:4,min:330,max:530,stroke:64,preload:2.6,bumperRear:175,nose:43,bumperClearance:12});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function capFloor(x,z,a,b,r){const q=-z,near=clamp(q,a,b),d=Math.hypot(x,q-near),R=r+G.radius;return d>=R?-Infinity:G.ball+G.underside+Math.sqrt(R*R-d*d)*G.radius/R}
export function closedFloor(x,z){return Math.max(capFloor(x,z,-40,0,G.headRadius),capFloor(x,z,-G.rear,-40,G.tubeRadius))}
export function mouth(s,x=s.x,z=s.z){return Math.hypot(x,z)<=s.level.xy}
export function floor(s,x=s.x,z=s.z){return mouth(s,x,z)?G.ball:closedFloor(x,z)}
export function clearance(s){return {ball:Math.hypot(s.x,s.z),vertical:s.h-floor(s),bumper:G.bumperRear-(s.z+G.nose)}}
export function safe(s){return [s.x,s.z,s.h].every(Number.isFinite)&&s.h>=G.min-1e-7&&s.h<=G.max+1e-7&&clearance(s).bumper>=G.bumperClearance&&(s.latched?s.h===G.ball&&s.x===0&&s.z===0:s.h+1e-7>=floor(s))}
export function sweep(s,dx,dz){if(!Number.isFinite(dx)||!Number.isFinite(dz))return {x:s.x,z:s.z,blocked:true,kind:'input'};const tx=clamp(s.x+dx,-160,160),tz=clamp(s.z+dz,-350,s.approached?Math.min(40,G.bumperRear-G.nose-G.bumperClearance):-85),N=Math.max(1,Math.ceil(Math.hypot(tx-s.x,tz-s.z)/.5));let x=s.x,z=s.z;for(let i=1;i<=N;i++){const a=s.x+(tx-s.x)*i/N,b=s.z+(tz-s.z)*i/N;if(s.h+1e-7<closedFloor(a,b))return {x,z,blocked:true,kind:'ball'};x=a;z=b}return {x:tx,z:tz,blocked:false}}
