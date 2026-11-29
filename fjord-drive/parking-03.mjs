// Independent low speed parking model. Positions refer to vehicle centre and trailer axle.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),move=(x,t,n)=>x+clamp(t-x,-n,n);
export function rotaryDelta(previous,next){return wrap(next-previous)}
export function rotateWheel(value,previous,next){return clamp(value-rotaryDelta(previous,next)/(Math.PI*1.5),-1,1)}
export function absoluteSteer(x,width){return clamp(-x/Math.max(width*.42,1),-1,1)}
export function rectangle(x,z,yaw,halfWidth,halfLength){const f=[Math.sin(yaw),Math.cos(yaw)],r=[Math.cos(yaw),-Math.sin(yaw)];return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*halfWidth*r[0]+b*halfLength*f[0],z+a*halfWidth*r[1]+b*halfLength*f[1]])}
function overlap(a,b){for(const p of [a,b])for(let k=0;k<2;k++){const q=p[(k+1)%4],r=p[k],axis=[q[1]-r[1],r[0]-q[0]],project=v=>v.map(c=>c[0]*axis[0]+c[1]*axis[1]),u=project(a),v=project(b);if(Math.max(...u)<=Math.min(...v)||Math.max(...v)<=Math.min(...u))return false}return true}
export const stages=[
 {name:'Rett inn',start:[0,-12,Math.PI],goal:[0,9,Math.PI],width:3.4,length:4.4},
 {name:'På skrå',start:[-5,-12,Math.PI+.18],goal:[-1.1,9.9,Math.PI],width:3.4,length:4.4},
 {name:'Presisjonsparkering',start:[5,-12,Math.PI-.18],goal:[1.1,9.9,Math.PI],width:2.8,length:3.8}
];
export class ParkingDrive{
 constructor(){this.reset()}
 reset(x=0,z=-12,yaw=Math.PI){Object.assign(this,{x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw,speed:0,steer:0,wheelAngle:0,pitch:0,roll:0,heave:0,gear:-1,articulation:0,surface:'asphalt',distance:0,contacts:0,contact:false,impact:0,forwardMoves:0})}
 step(dt,i,w){
 dt=clamp(dt,0,1/30);if(!dt)return;const old={x:this.x,z:this.z,yaw:this.yaw,tx:this.tx,tz:this.tz,tyaw:this.tyaw},requested=Math.sign(i.gear??-1);
 if(requested!==this.gear&&Math.abs(this.speed)<.07){if(requested===1)this.forwardMoves++;this.gear=requested;this.speed=0}
 this.steer=clamp(i.steer||0,-1,1);this.wheelAngle=move(this.wheelAngle,this.steer*.61,dt*1.6);
 const gas=clamp(i.gas||0,0,1),brake=clamp(i.brake||0,0,1),target=i.handbrake||brake>.01?0:this.gear*gas*(this.gear<0?1.35:2.2);
 this.speed=move(this.speed,target,(brake>.01||i.handbrake?3.8:gas>.01?1.25:1.7)*dt);
 const L=2.65,rear=1.36,hitch=2.2,trailer=2.6,v=this.speed,dyaw=v*Math.tan(this.wheelAngle)/L*dt,mid=this.yaw+dyaw/2;
 const rx=this.x-rear*Math.sin(this.yaw)+v*Math.sin(mid)*dt,rz=this.z-rear*Math.cos(this.yaw)+v*Math.cos(mid)*dt;
 this.yaw=wrap(this.yaw+dyaw);this.x=rx+rear*Math.sin(this.yaw);this.z=rz+rear*Math.cos(this.yaw);
 const hx=this.x-hitch*Math.sin(this.yaw),hz=this.z-hitch*Math.cos(this.yaw);
 this.tyaw=Math.atan2(hx-this.tx,hz-this.tz);this.tx=hx-trailer*Math.sin(this.tyaw);this.tz=hz-trailer*Math.cos(this.tyaw);
 const car=rectangle(this.x,this.z,this.yaw,1.06,2.14),bed=rectangle(this.tx,this.tz,this.tyaw,1.12,1.52),alpha=wrap(this.yaw-this.tyaw);
 const blocked=[car,bed].some(poly=>poly.some(([x,z])=>Math.abs(x)>37||Math.abs(z)>27)||(w.obstacles??[]).some(o=>overlap(poly,rectangle(o.x,o.z,0,o.hx,o.hz))))||(Math.abs(alpha)>1.35&&Math.abs(alpha)>Math.abs(wrap(old.yaw-old.tyaw)));
 if(blocked){if(!this.contact)this.contacts++;this.contact=true;this.impact=1;Object.assign(this,old);this.speed=0}else{this.contact=false;this.impact=Math.max(0,this.impact-dt*2);this.distance+=Math.hypot(this.x-old.x,this.z-old.z)}
 this.articulation=wrap(this.yaw-this.tyaw);
 }
}
export function parkingStatus(p,stage){const [x,z,yaw]=stage.goal,f=[Math.sin(yaw),Math.cos(yaw)],r=[Math.cos(yaw),-Math.sin(yaw)],corners=rectangle(p.tx,p.tz,p.tyaw,1.12,1.52);
 const inside=corners.every(([a,b])=>Math.abs((a-x)*r[0]+(b-z)*r[1])<=stage.width/2-.06&&Math.abs((a-x)*f[0]+(b-z)*f[1])<=stage.length/2-.06);
 const angle=Math.abs(wrap(p.tyaw-yaw)),distance=Math.hypot(p.tx-x,p.tz-z);return {inside,angle,distance,complete:inside&&angle<.14&&Math.abs(p.speed)<.055}}
