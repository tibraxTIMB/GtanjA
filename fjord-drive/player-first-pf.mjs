// PLAYER FIRST: a single situation-dependent prompt. Game speed is m/s.
export function playerPhase({active=true,hasJob=false,distance=Infinity,speed=0,ready=false,parking=false,manual=false}={}){
 if(!active||!hasJob)return 'idle';
 if(ready)return 'ready';
 if(manual&&distance<18&&Math.abs(speed)<.45)return 'interact';
 if(distance<24)return parking?'park':'arrive';
 return 'drive';
}
export function parkingInstruction(p,q,ready){
 if(ready)return '✓ Korrekt parkert';
 if(!q?.parking)return 'Stopp ved målet';
 if(Math.abs(p.speed)>.45)return 'Brems og stopp i feltet';
 const b=q.parking,c=Math.cos(b.yaw),s=Math.sin(b.yaw),inside=(x,z)=>{const dx=x-q.x,dz=z-q.z;return Math.abs(c*dx-s*dz)<=b.width/2-1.1&&Math.abs(s*dx+c*dz)<=b.length/2-2.3};
 if(!inside(p.x,p.z))return 'Plasser bilen i feltet';
 if(!inside(p.tx,p.tz))return 'Få Tanja inn i feltet';
 return 'Rett opp bil og Tanja';
}

export function arrivalFraming(distance,speed,eligible=true){
 if(!eligible||!Number.isFinite(distance))return 0;
 const t=Math.max(0,Math.min(1,(36-distance)/24)),v=Math.max(0,Math.min(1,(5-Math.abs(speed))/3));
 return t*t*(3-2*t)*v;
}
// Extract a few spaced chevrons from the actual route, never a straight shortcut.
export function routeChevrons(route,spacing=8,max=6){
 const points=route?.points??[],out=[];let traveled=0,next=spacing;
 for(let i=1;i<points.length&&out.length<max;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<.001)continue;
 while(next<=traveled+L&&out.length<max){const t=(next-traveled)/L;out.push({x:a.x+dx*t,z:a.z+dz*t,yaw:Math.atan2(dx,dz)});next+=spacing}traveled+=L}
 return out;
}
export function phaseSound(previous,next){return next==='ready'&&previous!=='ready'?'ready':next==='park'&&previous!=='park'&&previous!=='ready'?'arrival':null}
