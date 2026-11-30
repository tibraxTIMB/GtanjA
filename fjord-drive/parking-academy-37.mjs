// Low-speed no-slip articulated kinematics, matched to the procedural game rig.
// Game dimensions, not a calibrated real vehicle or driving qualification.
import {rectangle,rotateWheel,absoluteSteer} from './parking-03.mjs';
export {rectangle,rotateWheel,absoluteSteer};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),toward=(v,t,d)=>v+clamp(t-v,-d,d);
export const geometry=Object.freeze({wheelbase:2.85,rear:1.425,hitch:2.48,trailer:2.6,maxSteer:.61,carHalfW:1.08,carHalfL:2.345,trailerHalfW:1.15,trailerHalfL:1.52});
const G=geometry;
export function ackermann(angle,x){const k=Math.tan(angle)/G.wheelbase;return Math.atan2(G.wheelbase*k,1-x*k)}
export function poseAt(x,z,yaw,tyaw=yaw){return {x,z,yaw:wrap(yaw),tyaw:wrap(tyaw),tx:x-G.hitch*Math.sin(yaw)-G.trailer*Math.sin(tyaw),tz:z-G.hitch*Math.cos(yaw)-G.trailer*Math.cos(tyaw)}}
export function advance(p,ds,angle){const k=Math.tan(clamp(angle,-G.maxSteer,G.maxSteer))/G.wheelbase,dy=ds*k,mid=p.yaw+dy/2,scale=Math.abs(dy)<1e-8?1:Math.sin(dy/2)/(dy/2);let x=p.x-G.rear*Math.sin(p.yaw)+ds*scale*Math.sin(mid),z=p.z-G.rear*Math.cos(p.yaw)+ds*scale*Math.cos(mid);const rate=(a,b)=>(Math.sin(a-b)-(G.hitch-G.rear)*k*Math.cos(a-b))/G.trailer;const m=p.tyaw+ds*rate(p.yaw,p.tyaw)/2,tyaw=wrap(p.tyaw+ds*rate(mid,m)),yaw=wrap(p.yaw+dy);return poseAt(x+G.rear*Math.sin(yaw),z+G.rear*Math.cos(yaw),yaw,tyaw)}
export function footprints(p){return [rectangle(p.x,p.z,p.yaw,G.carHalfW,G.carHalfL),rectangle(p.tx,p.tz,p.tyaw,G.trailerHalfW,G.trailerHalfL),rectangle(p.tx+1.95*Math.sin(p.tyaw),p.tz+1.95*Math.cos(p.tyaw),p.tyaw,.48,.70)]}
function overlap(a,b){for(const p of [a,b])for(let k=0;k<2;k++){const q=p[(k+1)%4],r=p[k],axis=[q[1]-r[1],r[0]-q[0]],project=v=>v.map(c=>c[0]*axis[0]+c[1]*axis[1]),u=project(a),v=project(b);if(Math.max(...u)<=Math.min(...v)||Math.max(...v)<=Math.min(...u))return false}return true}
export function blocked(p,w){return footprints(p).some(poly=>poly.some(([x,z])=>Math.abs(x)>37||Math.abs(z)>27)||(w.obstacles??[]).some(o=>overlap(poly,rectangle(o.x,o.z,o.yaw||0,o.hx,o.hz))))}
export class ParkingDrive{
 constructor(){this.reset()}
 reset(x=0,z=-12,yaw=Math.PI,tyaw=yaw){Object.assign(this,poseAt(x,z,yaw,tyaw),{speed:0,steer:0,wheelAngle:0,pitch:0,roll:0,heave:0,gear:-1,articulation:wrap(yaw-tyaw),surface:'asphalt',distance:0,contacts:0,contact:false,impact:0,forwardMoves:0,forwardDistance:0,reverseDistance:0,maxArticulation:0,guideUsed:false})}
 step(dt,i,w){dt=clamp(dt,0,1/30);if(!dt)return;const requested=Math.sign(i.gear??-1);if(requested!==this.gear&&Math.abs(this.speed)<.07){if(requested===1)this.forwardMoves++;this.gear=requested;this.speed=0}this.steer=clamp(i.steer||0,-1,1);this.wheelAngle=toward(this.wheelAngle,this.steer*G.maxSteer,dt*1.6);
 const gas=clamp(i.gas||0,0,1),brake=clamp(i.brake||0,0,1),target=i.handbrake||brake>.01?0:this.gear*gas*(this.gear<0?1.35:2.2);this.speed=toward(this.speed,target,(brake>.01||i.handbrake?3.8:gas>.01?1.25:1.7)*dt);
 const ds=this.speed*dt,next=advance(this,ds,this.wheelAngle),alpha=wrap(next.yaw-next.tyaw);if(blocked(next,w)||(Math.abs(alpha)>1.35&&Math.abs(alpha)>Math.abs(this.articulation))){if(!this.contact)this.contacts++;this.contact=true;this.impact=1;this.speed=0}else{Object.assign(this,next);this.contact=false;this.impact=Math.max(0,this.impact-dt*2);this.distance+=Math.abs(ds);if(ds>0)this.forwardDistance+=ds;else this.reverseDistance-=ds}this.articulation=wrap(this.yaw-this.tyaw);this.maxArticulation=Math.max(this.maxArticulation,Math.abs(this.articulation))}
}
function makeStage(name,brief,segments,width,length,tolerance,angle,extra=[]){const goal=[0,8,Math.PI],target=poseAt(0,8-G.hitch-G.trailer,Math.PI);let p=target;for(const [d,a] of segments)for(let i=0;i<Math.round(d/.02);i++)p=advance(p,.02,a);return {name,brief,start:[p.x,p.z,p.yaw,p.tyaw],goal,width,length,tolerance,angle,segments,extra}}
export const stages=[
 makeStage('01 · Rett bak','Hald rattet i ro. Små korrigeringar. Stopp på merket.',[[16,0]],3.6,4.6,.45,8),
 makeStage('02 · Sideforskyving','Flytt hengaren sidevegs og rett opp att før målet.',[[6,0],[5,.28],[5,-.28],[4,0]],3.3,4.3,.32,6),
 makeStage('03 · Skrå innkøyring','Bygg ein moderat vinkel, følg etter med bilen, rett opp.',[[5,0],[7,.32],[5,0]],3.1,4.1,.25,5),
 makeStage('04 · 90° på god side','Følg hengaren rundt hjørnet. Pass på bilfronten.',[[4,0],[8.61,.48],[6,0]],2.95,3.9,.20,4),
 makeStage('05 · Blindside meisterprøva','90° motsett side, smal bås. Bruk spegelutsyn, stopp og korriger.',[[4,0],[8.61,-.48],[5,0]],2.75,3.7,.14,3)
];
export function parkingStatus(p,s){const [x,z,yaw]=s.goal,dx=p.tx-x,dz=p.tz-z,lat=dx*Math.cos(yaw)-dz*Math.sin(yaw),long=dx*Math.sin(yaw)+dz*Math.cos(yaw),angle=Math.abs(wrap(p.tyaw-yaw)),distance=Math.hypot(dx,dz),inside=rectangle(p.tx,p.tz,p.tyaw,G.trailerHalfW,G.trailerHalfL).every(([a,b])=>Math.abs((a-x)*Math.cos(yaw)-(b-z)*Math.sin(yaw))<=s.width/2-.035&&Math.abs((a-x)*Math.sin(yaw)+(b-z)*Math.cos(yaw))<=s.length/2-.035);return {inside,angle,distance,lat,long,complete:inside&&Math.abs(lat)<=s.tolerance&&Math.abs(long)<=s.tolerance&&angle<=s.angle*Math.PI/180&&Math.abs(p.speed)<.055}}
export function predictParking(p,w,metres=8){const car=[],trailer=[],ticks=[],samples=[],direction=p.gear===1?1:-1;let q={...p},contact=null;for(let i=0;i<=Math.round(metres/.10);i++){if(i){q=advance(q,direction*.10,p.wheelAngle||0)}const [a,b]=footprints(q);samples.push({car:a,trailer:b});if(i%5===0){car.push(a);trailer.push(b)}if(i%10===0)ticks.push({metres:i/10,car:a,trailer:b});if(blocked(q,w)||Math.abs(wrap(q.yaw-q.tyaw))>1.35){contact=i/10;break}}return {car,trailer,ticks,samples,contact}}
export function parkingStars(p,s,time,exam=false){const status=parkingStatus(p,s);if(!status.complete)return 0;return p.contacts===0&&p.forwardMoves<=1&&status.distance<=s.tolerance*.85&&status.angle<=s.angle*Math.PI/240&&(!exam||!p.guideUsed)?3:p.contacts<=1&&p.forwardMoves<=3?2:1}
export const cameraNames=['Utvendig','Oversyn','Venstre spegelutsyn','Loddrett ovanfrå','Høgre spegelutsyn','Bak hengaren','bZ4X Cockpit','bZ4X venstre spegel','bZ4X høgre spegel'];
