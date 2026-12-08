const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function stick(dx,dy,r){const x=clamp(dx/Math.max(r,1),-1,1),y=clamp(-dy/Math.max(r,1),-1,1);return {steer:-x,gas:y>.09?(y-.09)/.91:0,brake:y<-.09?(-y-.09)/.91:0}}
export function roadSupport(p,segments,manual){
 if(p.gear!==1||Math.abs(p.speed)<1||!segments?.length||Math.abs(manual)>.55)return manual;
 const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw);
 let best=null;
 for(const s of segments){if(s.s!=='asphalt')continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l=Math.hypot(dx,dz);if(l<.001)continue;const t=clamp(((p.x-s.a[0])*dx+(p.z-s.a[1])*dz)/(l*l),0,1),x=s.a[0]+t*dx,z=s.a[1]+t*dz,d=Math.hypot(x-p.x,z-p.z),alignment=(fx*dx+fz*dz)/l;if(Math.abs(alignment)<.65||d>s.w/2+1)continue;const score=d+2*(1-Math.abs(alignment));if(!best||score<best.score){const dir=Math.sign(alignment);best={x,z,dx:dir*dx/l,dz:dir*dz/l,d,w:s.w,score}}}
 if(!best)return manual;
 const look=clamp(Math.abs(p.speed)*.8,7,18),rightX=-best.dz,rightZ=best.dx;
 const tx=best.x+best.dx*look+rightX*best.w*.23,tz=best.z+best.dz*look+rightZ*best.w*.23;
 const error=Math.atan2(Math.sin(Math.atan2(tx-p.x,tz-p.z)-p.yaw),Math.cos(Math.atan2(tx-p.x,tz-p.z)-p.yaw));
 return clamp(manual+clamp(error*1.6,-.34,.34)*(1-Math.abs(manual)/.55),-1,1)
}
