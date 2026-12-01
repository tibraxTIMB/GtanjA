// In-world coupling assistance, metres; does not apply throttle or choose gears.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
export function hitchStatus(p){const bx=p.x-2.2*Math.sin(p.yaw),bz=p.z-2.2*Math.cos(p.yaw),sx=p.tx+2.6*Math.sin(p.tyaw),sz=p.tz+2.6*Math.cos(p.tyaw),dx=bx-sx,dz=bz-sz,forward=dx*Math.sin(p.tyaw)+dz*Math.cos(p.tyaw),lateral=dx*Math.cos(p.tyaw)-dz*Math.sin(p.tyaw),angle=wrap(p.yaw-p.tyaw),gap=Math.hypot(dx,dz);return {bx,bz,sx,sz,forward,lateral,angle,gap,ready:gap<=.08&&Math.abs(angle)<=.18&&forward>=-.04&&Math.abs(p.speed)<.055}}
export function hitchInstruction(s){return s.ready?'Klar for kopling':'Rygg roleg og brems sjølv'}
