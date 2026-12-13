// ELGOPATEN: fictional wildlife character. No rewards for chasing or approaching wildlife.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const elkInitial=()=>({mood:'vaktar',calm:0,agitation:0,cooldown:0,encounters:0,near:false});
export function elkReaction(state,{distance,speed,friend=false,story=false,dt=0}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.15);if(!Number.isFinite(distance)||!Number.isFinite(speed))return state;
 const near=distance<36,fast=Math.abs(speed)>5,close=distance<9;
 const agitation=clamp(state.agitation+dt*(near&&(fast||close)?1.6:-.7),0,3);
 const calm=near&&!close&&Math.abs(speed)<.15?clamp(state.calm+dt,0,8):Math.max(0,state.calm-dt*2);
 const mood=close?'trekkjer unna':near&&agitation>.7?'hissig':near&&friend?'ven':near&&calm>2.5?'roleg':near?'vaktar':story?'ventar':'vandrar';
 return {mood,calm,agitation,cooldown:Math.max(0,state.cooldown-dt),encounters:state.encounters+(!state.near&&near?1:0),near:distance<42&&(state.near||near)};
}
export const elkLine=(mood,friend=false)=>({
 'trekkjer unna':'Tanja: Litt avstand, takk!',
 hissig:'Elgopaten: HRRRM! Tanja: Han har tydelegvis ein dårleg dag.',
 ven:'Tanja: Der er kompisen vår! Han nikkar til oss.',
 roleg:'Tanja: Sjå, no roar han seg. Me gjev han fred.',
 vaktar:friend?'Tanja: Elgopaten passar på her.':'Tanja: Rolf trudde visst elgen var utrydda. Sjå kven som står her!',
 ventar:'Elgopaten ventar ved Gardane.',
 vandrar:'Elgopaten er ute på tur.'
})[mood]??'';
export function findElkSpot(origin,clear,min=10,max=42){
 for(let r=min;r<=max;r+=4)for(let i=0;i<16;i++){const a=i*Math.PI/8,q={x:origin.x+Math.cos(a)*r,z:origin.z+Math.sin(a)*r};if(clear(q.x,q.z,1.8))return q}
 return null;
}
export function elkPatrol(paths,clear){
 const candidates=[];for(const p of paths.filter(p=>p.a==='town'&&p.b==='north'||p.a==='lakeNorth'&&p.b==='farm'||p.a==='farm'||p.b==='farm')){
  for(let i=1;i<p.points.length-1;i+=Math.max(1,Math.floor(p.points.length/14))){
   const a=p.points[i-1],b=p.points[i+1],q=p.points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
   for(const side of [-1,1]){const x=q[0]+side*(b[1]-a[1])/d*(p.w/2+4.8),z=q[1]-side*(b[0]-a[0])/d*(p.w/2+4.8);if(clear(x,z,1.8))candidates.push({x,z})}
  }
 }
 for(const a of candidates)for(const b of candidates){const d=dist(a,b);if(d<7||d>28)continue;let ok=true;for(let i=0;i<=12;i++)if(!clear(a.x+(b.x-a.x)*i/12,a.z+(b.z-a.z)*i/12,1.8)){ok=false;break}if(ok)return [a,b]}
 return candidates.length?[candidates[0]]:[];
}
export function moveElk(pos,target,dt,speed,clear,player=null){
 if(!target||!Number.isFinite(dt)||dt<=0)return {...pos,moving:false};const d=dist(pos,target);
 if(d<.08)return {...pos,moving:false};const f=Math.min(1,speed*Math.min(.15,dt)/d),next={x:pos.x+(target.x-pos.x)*f,z:pos.z+(target.z-pos.z)*f};
 if(!clear(next.x,next.z,1.2)||player&&dist(next,player)<Math.min(8,dist(pos,player)))return {...pos,moving:false};
 return {...next,yaw:Math.atan2(target.x-pos.x,target.z-pos.z),moving:true};
}

// Fictional companion mechanic, not real animal transport. Separate from cargo and road-load approval.
export function canInviteElk({friend,visible,riding,distance,speed,available}){return friend===true&&visible===true&&!riding&&available===true&&Number.isFinite(distance)&&distance>=9&&distance<=30&&Number.isFinite(speed)&&Math.abs(speed)<=.055}
export const rideLines=Object.freeze(['Tanja: Me har ein høgst levande passasjer!','Elgopaten: Hrrrm! Tanja: Ja, konfirmasjonsbiletet blei fint.','Tanja: Rolf hadde nok ikkje rekna med dette i trafikkmodellen.','Tanja: Geviret i vinden. Livet er godt.']);
