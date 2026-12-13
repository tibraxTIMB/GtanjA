// B04: pure CSS-pixel gesture math. Does not mutate cargo or apply load physics.
export const dragThreshold=7;
export function rayBox(o,d,lo,hi){let a=0,b=Infinity;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-8){if(o[i]<lo[i]||o[i]>hi[i])return null}else{const u=(lo[i]-o[i])/d[i],v=(hi[i]-o[i])/d[i];a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));if(a>b)return null}}return Number.isFinite(a)?a:null}
export function rayPlane(o,d,y){if(Math.abs(d[1])<1e-7)return null;const t=(y-o[1])/d[1];return t>=0&&Number.isFinite(t)?[o[0]+d[0]*t,o[2]+d[2]*t]:null}
export function dragPosition(q,offset,front){return {x:Math.round((q[0]+offset[0])*100)/100,z:Math.round((-front-q[1]-offset[1])*100)/100}}
export function moved(a,b){return Math.hypot(a.x-b.x,a.y-b.y)>=dragThreshold}
export function angle(a,b){return Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI}
export function turn(prev,next,carry,rot){carry+=((next-prev+540)%360)-180;if(Math.abs(carry)>=60){carry-=Math.sign(carry)*90;rot=rot===0?90:0;return {carry,rot,changed:true}}return {carry,rot,changed:false}}
export function groundZone(x,z,width,bedWidth){return Math.abs(x)>=bedWidth/2+width/2+.12&&Math.abs(x)<=3.5&&z>=-.8&&z<=3.5}
