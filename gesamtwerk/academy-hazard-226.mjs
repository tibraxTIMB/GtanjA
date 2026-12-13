// Deterministic crossing exercise. Animal waits if the path is occupied; collision geometry remains authoritative.
import {blocked} from './parking-academy-37.mjs';
export function animalCrossing(spec){
 if(!spec)return null;
 const obstacle={x:spec.x-4.2,z:spec.z,hx:.32,hz:.64,yaw:Math.PI/2,kind:'animal'};
 const s={phase:'waiting',stopped:false,obstacle,step(dt,p){dt=Math.max(0,Math.min(.1,dt));const speed=Math.abs(p.speed||0),distance=Math.min(Math.hypot(p.x-spec.x,p.z-spec.z),Math.hypot(p.tx-spec.x,p.tz-spec.z));if(s.phase==='waiting'&&distance<6.5&&speed>.02)s.phase='crossing';if(s.phase==='crossing'){if(speed<.055)s.stopped=true;const x=Math.min(spec.x+4.2,obstacle.x+dt*1.15),next={...obstacle,x};if(!blocked(p,{obstacles:[next]}))obstacle.x=x;if(obstacle.x>=spec.x+4.2-.001)s.phase='clear'}else if(s.phase==='clear'&&speed<.055)s.stopped=true},get done(){return s.phase==='clear'&&s.stopped},get message(){return s.phase==='waiting'?'Ver merksam på dyr ved løypa':s.phase==='crossing'?'Dyr kryssar · stopp og vent':s.stopped?'Fri bane · hald fram':'Stopp heilt før du held fram'}};
 return s;
}
