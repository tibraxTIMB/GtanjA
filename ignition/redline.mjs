const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Redline {
 constructor(){this.reset()}
 reset(){Object.assign(this,{x:0,z:-80,yaw:Math.PI/2,vx:0,vz:0,steer:0,tx:-4.8,tz:-80,tyaw:Math.PI/2,speed:0,slip:0,pitch:0,roll:0,acceleration:0})}
 step(dt,input,world){
 dt=clamp(dt,0,.033);const old={x:this.x,z:this.z,yaw:this.yaw,tx:this.tx,tz:this.tz,tyaw:this.tyaw};
 const previousSpeed=this.speed;
 const road=world.isRoad(this.x,this.z),grip=road?7:3.2;
 this.steer+=(clamp(input.steer,-1,1)-this.steer)*(1-Math.exp(-12*dt));
 let f=this.vx*Math.sin(this.yaw)+this.vz*Math.cos(this.yaw),l=this.vx*Math.cos(this.yaw)-this.vz*Math.sin(this.yaw);
 const gear=Math.sign(input.gear),max=gear<0?3.333:road?30.556:13;
 if(input.brake)f*=Math.exp(-8*dt);else if(input.gas&&gear)f+=gear*(gear<0?2.2:6.5)*Math.max(.12,1-Math.abs(f)/max)*dt;else f*=Math.exp(-.65*dt);
 f=clamp(f,-3.333,road?30.556:13);if(gear<0&&f>0)f=Math.max(0,f-5*dt);if(gear>0&&f<0)f=Math.min(0,f+5*dt);this.yaw=angle(this.yaw+f*Math.tan(this.steer*.72/(1+Math.abs(f)*.085))/2.65*dt);
 const lateral=l*Math.exp(-grip*dt);this.vx=Math.sin(this.yaw)*f+Math.cos(this.yaw)*lateral;this.vz=Math.cos(this.yaw)*f-Math.sin(this.yaw)*lateral;
 if(input.brake){this.vx*=Math.exp(-3*dt);this.vz*=Math.exp(-3*dt)}if(Math.hypot(this.vx,this.vz)<.06&&(!input.gas||input.brake||!gear))this.vx=this.vz=0;
 this.x+=this.vx*dt;this.z+=this.vz*dt;
 const hx=this.x-Math.sin(this.yaw)*2.2,hz=this.z-Math.cos(this.yaw)*2.2;
 this.tyaw=Math.atan2(hx-this.tx,hz-this.tz);this.tx=hx-Math.sin(this.tyaw)*2.6;this.tz=hz-Math.cos(this.tyaw)*2.6;
 const blocked=(x,z,a,len,w)=>Math.abs(x)>980||z< -350||z>980||world.obstacles.some(o=>[-len/2,0,len/2].some(t=>Math.abs(x+Math.sin(a)*t-o.x)<o.hx+w/2&&Math.abs(z+Math.cos(a)*t-o.z)<o.hz+w/2));
 if(blocked(this.x,this.z,this.yaw,3.2,1.9)||blocked(this.tx,this.tz,this.tyaw,2.2,2)||(gear<0&&Math.abs(angle(this.yaw-this.tyaw))>1.45&&Math.abs(angle(this.yaw-this.tyaw))>=Math.abs(angle(old.yaw-old.tyaw)))){Object.assign(this,old);this.vx=this.vz=0}
 this.speed=this.vx*Math.sin(this.yaw)+this.vz*Math.cos(this.yaw);this.slip=this.vx*Math.cos(this.yaw)-this.vz*Math.sin(this.yaw);this.acceleration+=(clamp((this.speed-previousSpeed)/Math.max(dt,.001),-12,8)-this.acceleration)*(1-Math.exp(-5*dt));this.pitch+=(-this.acceleration*.55-this.pitch)*(1-Math.exp(-6*dt));this.roll+=(clamp(-this.steer*this.speed*this.speed*.035,-7,7)-this.roll)*(1-Math.exp(-5*dt));
 }
}