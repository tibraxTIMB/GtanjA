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
