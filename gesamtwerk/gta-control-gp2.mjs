// GP2 controller-only direction changes; touch and precision still use AutoGear.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),unit=v=>clamp(Number(v)||0,0,1),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class SmoothDirection{
 constructor(){this.reset()}
 reset(){this.state='idle';this.wait=0;this.dir=0;this.lock=false}
 step(raw,current,speed,dt){const f=unit(raw.gas),r=unit(raw.brake),dir=f>.015?1:r>.015?-1:0,demand=dir>0?f:r;
 const out=(state,gear=current,gas=0,brake=0)=>{this.state=state;return {state,gear,gas,brake}};
 if(raw.handbrake||raw.stop||(f>.015&&r>.015)){this.lock=true;this.wait=0;return out('brake',current,0,raw.stop?1:Math.max(f,r))}
 if(!dir){this.reset();return out('idle')}
 if(this.lock)return out(Math.abs(speed)>.025?'brake':'release',current,0,demand)
 if(dir!==this.dir){this.dir=dir;this.wait=0}
 if(Math.abs(speed)>.025&&Math.sign(speed)!==dir){this.wait=0;return out('brake',current,0,demand)}
 if(current!==dir){if(Math.abs(speed)>.025){this.wait=0;return out('brake',current,0,demand)}this.wait+=clamp(dt,0,.05);if(this.wait<.12)return out('brake',current,0,demand);this.wait=0;return out('shift',dir)}
 this.wait=0;return out(dir===1?'forward':'reverse',dir,demand)
 }
}
export function cameraStep(state,lookX,lookY,rear,dt,enabled=true){const d=clamp(dt,0,.1),x=clamp(lookX||0,-1,1),y=clamp(lookY||0,-1,1),moving=enabled&&(Math.abs(x)>.02||Math.abs(y)>.02);
 let yaw=state?.yaw??0,tilt=state?.tilt??0,hold=state?.hold??0,back=state?.back??0;
 if(moving){yaw=wrap(yaw+x*d*2.6);tilt=clamp(tilt-y*d*.9,-.30,.65);hold=.65}else{hold=Math.max(0,hold-d);if(!hold||!enabled){yaw*=Math.exp(-d*5);tilt*=Math.exp(-d*5)}}
 back+=(enabled&&rear?1-back:-back)*(1-Math.exp(-d*13));if(!enabled)hold=0;
 if(Math.abs(yaw)<.002)yaw=0;if(Math.abs(tilt)<.002)tilt=0;if(back<.002)back=0;
 return {yaw,tilt,hold,back,active:!!(moving||hold||yaw||tilt||back)}
}
export function cameraPosition(p,state,distance,height,terrain){const a=p.yaw+state.yaw+Math.PI*state.back,r=Math.max(5,distance),x=p.x-Math.sin(a)*r,z=p.z-Math.cos(a)*r,y=Math.max(terrain(x,z)+2.1,terrain(p.x,p.z)+height+state.tilt*r);return {x,y,z,lookX:p.x,lookY:terrain(p.x,p.z)+1,lookZ:p.z}}
