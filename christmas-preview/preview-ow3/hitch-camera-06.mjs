const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function from(p,t){const d=p.map((x,i)=>x-t[i]),r=Math.hypot(...d);return {t:[...t],a:Math.atan2(d[0],d[2]),b:Math.asin(d[1]/r),r}}
export function pos(c){const q=Math.cos(c.b)*c.r;return [c.t[0]+Math.sin(c.a)*q,Math.max(.055,c.t[1]+Math.sin(c.b)*c.r),c.t[2]+Math.cos(c.a)*q]}
export function orbit(c,dx,dy){c.a=(c.a-dx*.008)%(2*Math.PI);c.b=clamp(c.b+dy*.008,-.32,1.48)}
export function zoom(c,f){if(Number.isFinite(f)&&f>0)c.r=clamp(c.r*f,.14,8)}
export function pan(c,dx,dy,h){const k=2*c.r*Math.tan(43*Math.PI/360)/Math.max(1,h),a=c.a,b=c.b,R=[Math.cos(a),0,-Math.sin(a)],U=[-Math.sin(a)*Math.sin(b),Math.cos(b),-Math.cos(a)*Math.sin(b)];c.t=c.t.map((v,i)=>clamp(v+(-dx*R[i]+dy*U[i])*k,[-2,.08,-4.4][i],[2,2.4,2.5][i]))}
