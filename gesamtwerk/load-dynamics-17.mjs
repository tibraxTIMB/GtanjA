// B09. SI units. Quasi-static educational model, not certified vehicle dynamics.
export const dynamicsSpec=Object.freeze({g:9.81,track:1.76,hitchHeight:.43,reserve:.12});
export const profileKey='gtanja.load.approved.v1';
export const scenarios=Object.freeze({static:{forward:0,right:0},brake:{forward:-4.905,right:0},left:{forward:0,right:-3.4335},right:{forward:0,right:3.4335},combined:{forward:-3.4335,right:2.943}});
export function massProperties(parts,axleDistance,track=dynamicsSpec.track){
 const mass=parts.reduce((n,p)=>n+p.kg,0);
 if(!(mass>0&&axleDistance>0&&track>0)||parts.some(p=>![p.kg,p.x,p.y,p.z,p.w,p.h,p.l].every(Number.isFinite)||p.kg<=0||p.y<0||Math.min(p.w,p.h,p.l)<0))throw Error('Invalid mass model');
 const cg={x:0,y:0,z:0};for(const p of parts)for(const k of ['x','y','z'])cg[k]+=p.kg*p[k]/mass;
 const inertia={roll:0,pitch:0,yaw:0};for(const p of parts){const x=p.x-cg.x,y=p.y-cg.y,z=p.z-cg.z;inertia.roll+=p.kg*((p.w*p.w+p.h*p.h)/12+x*x+y*y);inertia.pitch+=p.kg*((p.l*p.l+p.h*p.h)/12+z*z+y*y);inertia.yaw+=p.kg*((p.w*p.w+p.l*p.l)/12+x*x+z*z)}
 const ball=mass*(axleDistance-cg.z)/axleDistance;return {mass,cg,inertia,axleDistance,track,ball,axle:mass-ball}
}
export function reactions(p,acc={},towFraction=1){
 const g=dynamicsSpec.g,forward=acc.forward??0,right=acc.right??0;
 if(![forward,right,towFraction].every(Number.isFinite)||towFraction<0||towFraction>1)throw Error('Invalid acceleration');
 // +forward acceleration is away from trailer; +right is acceleration to right.
 // towFraction: fraction of longitudinal force acting at ball instead of road.
 const lever=p.cg.y-dynamicsSpec.hitchHeight*towFraction,ball=p.ball-p.mass*forward*lever/(g*p.axleDistance),axle=p.mass-ball;
 const sideMoment=p.mass*(p.cg.x-right*p.cg.y/g),rightWheel=axle/2+sideMoment/p.track,leftWheel=axle-rightWheel,minWheel=Math.min(leftWheel,rightWheel);
 const wheelReserve=axle>0?minWheel/axle:-1,lateralLimit=p.cg.y>0?Math.max(0,(axle*p.track/2-Math.abs(p.mass*p.cg.x))*g/(p.mass*p.cg.y)):Infinity;
 return {forward,right,ball,axle,leftWheel,rightWheel,wheelReserve,lateralLimit,unloaded:minWheel<=0||axle<=0,ballLift:ball<=0,warning:wheelReserve<dynamicsSpec.reserve||ball<=0}
}
export function evaluateEnvelope(p){const cases=Object.fromEntries(Object.entries(scenarios).map(([k,a])=>[k,reactions(p,a)]));const a=Object.values(cases);return {cases,minWheelReserve:Math.min(...a.map(v=>v.wheelReserve)),minBall:Math.min(...a.map(v=>v.ball)),maxBall:Math.max(...a.map(v=>v.ball)),wheelLift:a.some(v=>v.unloaded),ballLift:a.some(v=>v.ballLift)}}
export function validateProfile(p){if(!p||p.schema!=='gtanja.load.v1'||p.approved!==true||!p.massProperties||!Array.isArray(p.cargo)||p.cargo.length>40)return false;const m=p.massProperties;return [m.mass,m.cg?.x,m.cg?.y,m.cg?.z,m.inertia?.roll,m.inertia?.pitch,m.inertia?.yaw,m.axleDistance,m.track,m.ball,m.axle].every(Number.isFinite)&&m.mass>0&&m.cg.y>0&&m.axleDistance>0&&m.track>0&&Math.min(m.inertia.roll,m.inertia.pitch,m.inertia.yaw)>0&&Math.abs(m.ball+m.axle-m.mass)<1e-6&&p.cargo.every(o=>o&&typeof o.id==='string'&&typeof o.kind==='string'&&typeof o.name==='string'&&[o.kg,o.x,o.y,o.z,o.w,o.l,o.h,o.rot].every(Number.isFinite)&&Math.min(o.kg,o.w,o.l,o.h)>0&&[0,90].includes(o.rot))}
export function readProfile(storage){try{const p=JSON.parse(storage.getItem(profileKey)||'null');return validateProfile(p)?p:null}catch{return null}}
