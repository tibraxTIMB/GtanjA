// Conservative contact envelope in mm, matched to the procedural coupler.
export const G=Object.freeze({ball:430,radius:25,headRadius:43,rear:228,tubeRadius:37,underside:24,pitch:4,min:330,max:530,stroke:64,preload:2.6});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function closedFloor(x,z){const local=-z,near=clamp(local,-G.rear,0),d=Math.hypot(x,local-near),R=(local>=-40?G.headRadius:G.tubeRadius)+G.radius;return d>=R?-Infinity:G.ball+G.underside+Math.sqrt(R*R-d*d)*G.radius/R}
export function mouth(s,x=s.x,z=s.z){return Math.hypot(x,z)<=s.level.xy}
export function floor(s,x=s.x,z=s.z){return mouth(s,x,z)?G.ball:closedFloor(x,z)}
export function safe(s){return s.latched?s.h===G.ball:s.h+1e-7>=floor(s)}
export function sweep(s,dx,dz){if(!Number.isFinite(dx)||!Number.isFinite(dz))return {x:s.x,z:s.z,blocked:true};const tx=clamp(s.x+dx,-160,160),tz=clamp(s.z+dz,-350,s.approached?40:-85),N=Math.max(1,Math.ceil(Math.hypot(tx-s.x,tz-s.z)/.5));let x=s.x,z=s.z;for(let i=1;i<=N;i++){const a=s.x+(tx-s.x)*i/N,b=s.z+(tz-s.z)*i/N;if(s.h+1e-7<closedFloor(a,b))return {x,z,blocked:true};x=a;z=b}return {x:tx,z:tz,blocked:false}}
