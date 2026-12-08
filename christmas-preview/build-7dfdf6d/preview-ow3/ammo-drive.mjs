// Experimental physical vehicle backend. Uses Bullet raycast wheels and a ball hitch.
// The stable Fjord Drive backend remains available until browser/device validation passes.
import {steeringCurve,steeringTarget} from '../ignition/lightning/steering-204.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export async function loadAmmo(pc){
 const base='https://developer.playcanvas.com/assets/modules/ammo/';
 pc.WasmModule.setConfig('Ammo',{glueUrl:base+'ammo.wasm.js',wasmUrl:base+'ammo.wasm.wasm',fallbackUrl:base+'ammo.js'});
 return new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Ammo module timeout')),20000);pc.WasmModule.getInstance('Ammo',m=>{clearTimeout(t);if(!m?.btRaycastVehicle)reject(Error('RaycastVehicle unavailable'));else resolve(m)})});
}
export class AmmoDrive{
 constructor(A,world){this.A=A;this.world=world;this.alloc=[];const keep=x=>(this.alloc.push(x),x),v=(x=0,y=0,z=0)=>new A.btVector3(x,y,z);this.v=v;this.keep=keep;
 this.config=keep(new A.btDefaultCollisionConfiguration());this.dispatch=keep(new A.btCollisionDispatcher(this.config));this.broad=keep(new A.btDbvtBroadphase());this.solver=keep(new A.btSequentialImpulseConstraintSolver());this.sim=keep(new A.btDiscreteDynamicsWorld(this.dispatch,this.broad,this.solver,this.config));const gravity=v(0,-9.81,0);this.sim.setGravity(gravity);A.destroy(gravity);
 this.mesh=keep(new A.btTriangleMesh());const a=v(),b=v(),c=v();const tri=(x,z,x2,z2,x3,z3)=>{a.setValue(x,world.height(x,z),z);b.setValue(x2,world.height(x2,z2),z2);c.setValue(x3,world.height(x3,z3),z3);this.mesh.addTriangle(a,b,c,true)};
 for(let z=-360;z<300;z+=6)for(let x=-360;x<360;x+=6){tri(x,z,x,z+6,x+6,z);tri(x+6,z,x,z+6,x+6,z+6)}[a,b,c].forEach(t=>A.destroy(t));this.makeBody(keep(new A.btBvhTriangleMeshShape(this.mesh,true,true)),0,0,0,0,0);
 for(const o of world.obstacles??[]){const half=v(Math.max(.06,o.hx),1.25,Math.max(.06,o.hz));const shape=keep(new A.btBoxShape(half));A.destroy(half);this.makeBody(shape,0,o.x,world.height(o.x,o.z)+1.25,o.z,0)}
 const bodyShape=(x,y,z)=>{const h=v(x,y,z),s=keep(new A.btBoxShape(h));A.destroy(h);return s};
 this.car=this.makeBody(bodyShape(.88,.38,2.02),1450,0,world.height(0,-80)+.72,-80,Math.PI/2);
 this.trailer=this.makeBody(bodyShape(.79,.32,1.37),250,-4.8,world.height(-4.8,-80)+.72,-80,Math.PI/2);
 this.carVehicle=this.makeVehicle(this.car,[[ -.94,-.16,1.36],[.94,-.16,1.36],[-.94,-.16,-1.36],[.94,-.16,-1.36]],true);
 this.trailerVehicle=this.makeVehicle(this.trailer,[[-.975,-.16,0],[.975,-.16,0]],false);
 const p1=v(0,-.29,-2.2),p2=v(0,-.29,2.6);this.hitch=keep(new A.btPoint2PointConstraint(this.car,this.trailer,p1,p2));this.sim.addConstraint(this.hitch,true);A.destroy(p1);A.destroy(p2);
 this.reset();
 }
 makeBody(shape,mass,x,y,z,yaw){const A=this.A,t=new A.btTransform();t.setIdentity();const pos=this.v(x,y,z),q=new A.btQuaternion(0,Math.sin(yaw/2),0,Math.cos(yaw/2));t.setOrigin(pos);t.setRotation(q);const motion=this.keep(new A.btDefaultMotionState(t)),inertia=this.v();if(mass)shape.calculateLocalInertia(mass,inertia);const info=new A.btRigidBodyConstructionInfo(mass,motion,shape,inertia),body=this.keep(new A.btRigidBody(info));this.sim.addRigidBody(body);body.setFriction(.8);if(mass){body.setActivationState(4);body.setDamping(.04,.12)}[t,pos,q,inertia,info].forEach(v=>A.destroy(v));return body}
 makeVehicle(body,points,isCar){const A=this.A,tuning=this.keep(new A.btVehicleTuning()),ray=this.keep(new A.btDefaultVehicleRaycaster(this.sim)),vehicle=this.keep(new A.btRaycastVehicle(tuning,body,ray));vehicle.setCoordinateSystem(0,1,2);this.sim.addAction(vehicle);const down=this.v(0,-1,0),axle=this.v(-1,0,0);
 for(let i=0;i<points.length;i++){const pos=this.v(...points[i]);vehicle.addWheel(pos,down,axle,.24,.34,tuning,isCar&&i<2);A.destroy(pos);const info=vehicle.getWheelInfo(i);info.set_m_suspensionStiffness(isCar?25:24);info.set_m_wheelsDampingRelaxation(2.3);info.set_m_wheelsDampingCompression(4.1);info.set_m_frictionSlip(isCar?3.6:3.0);info.set_m_rollInfluence(.12)}
 A.destroy(down);A.destroy(axle);return vehicle}
 teleport(body,x,z,yaw){const A=this.A,t=new A.btTransform();t.setIdentity();const pos=this.v(x,this.world.height(x,z)+.72,z),q=new A.btQuaternion(0,Math.sin(yaw/2),0,Math.cos(yaw/2)),zero=this.v();t.setOrigin(pos);t.setRotation(q);body.setWorldTransform(t);body.getMotionState().setWorldTransform(t);body.setLinearVelocity(zero);body.setAngularVelocity(zero);body.clearForces();body.activate();[t,pos,q,zero].forEach(v=>A.destroy(v))}
 reset(x=0,z=-80,yaw=Math.PI/2){this.teleport(this.car,x,z,yaw);this.teleport(this.trailer,x-4.8*Math.sin(yaw),z-4.8*Math.cos(yaw),yaw);this.carVehicle.resetSuspension();this.trailerVehicle.resetSuspension();Object.assign(this,{x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw,speed:0,steer:0,wheelAngle:0,pitch:0,roll:0,heave:0,gear:1,articulation:0,surface:'asphalt',distance:0,carY:null,trailerY:null,carQ:null,trailerQ:null})}
 read(body){const t=body.getWorldTransform(),o=t.getOrigin(),q=t.getRotation(),x=q.x(),y=q.y(),z=q.z(),w=q.w();return {x:o.x(),z:o.z(),y:o.y()-.72,yaw:Math.atan2(2*(w*y+x*z),1-2*(y*y+x*x)),q:[x,y,z,w]}}
 step(dt,i,world){
 const request=Math.sign(i.gear??1);if(Math.abs(this.speed)<.2)this.gear=request;
 const target=steeringCurve(i.steer);this.steer+=(target-this.steer)*(1-Math.exp(-dt*9));this.wheelAngle=steeringTarget(this.steer,this.speed).angle;
 const gas=clamp(i.gas||0,0,1),brake=clamp(i.brake||0,0,1),v=Math.abs(this.speed),g=this.gear,limit=g<0?3.33:30.56;
 const throttle=(v<limit&&g!==0&&brake===0&&!i.handbrake)?g*gas*4200:0;
 for(let j=0;j<4;j++){this.carVehicle.setSteeringValue(j<2?this.wheelAngle:0,j);this.carVehicle.applyEngineForce(j>=2?throttle/2:0,j);this.carVehicle.setBrake(i.handbrake?900:brake*450+(gas===0?18:0)+(v>limit?100:0),j)}
 for(let j=0;j<2;j++)this.trailerVehicle.setBrake(0,j);
 this.sim.stepSimulation(dt,0);
 const a=this.read(this.car),b=this.read(this.trailer);this.distance+=Math.hypot(a.x-this.x,a.z-this.z);this.x=a.x;this.z=a.z;this.yaw=a.yaw;this.tx=b.x;this.tz=b.z;this.tyaw=b.yaw;this.carY=a.y;this.trailerY=b.y;this.carQ=a.q;this.trailerQ=b.q;
 const vel=this.car.getLinearVelocity();this.speed=vel.x()*Math.sin(this.yaw)+vel.z()*Math.cos(this.yaw);this.articulation=wrap(this.yaw-this.tyaw);this.surface=world.surface?.(this.x,this.z)??'asphalt';
 if(![this.x,this.z,this.yaw,this.speed,this.tx,this.tz].every(Number.isFinite))throw Error('Non-finite physical state');
 }
}
