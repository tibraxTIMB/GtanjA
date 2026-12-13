import {golfHoles} from './golf-world-we.mjs';
// Local map and navigation only. Coordinates are game metres, not live GPS.
import {waterInfo,ground} from './town-plan-19.mjs';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const xy=a=>({x:a[0],z:a[1]});
export function buildRouteGraph(paths,speedAt){
 const nodes=new Map(),edges=[];
 const vertex=(x,z)=>{const k=Math.round(x*100)+','+Math.round(z*100);if(!nodes.has(k))nodes.set(k,{x,z,edges:[]});return nodes.get(k)};
 for(const path of paths)for(let i=1;i<path.points.length;i++){
  const a=vertex(...path.points[i-1]),b=vertex(...path.points[i]),length=dist(a,b);if(length<.001)continue;
  const speed=clamp(Number(speedAt?.((a.x+b.x)/2,(a.z+b.z)/2))||10,2,25)*.80;
  const forward=path.type!=='ring',backward=path.type!=='bir';
  const edge={a,b,length,speed,forward,backward};edges.push(edge);
  if(forward)a.edges.push({to:b,length,speed});if(backward)b.edges.push({to:a,length,speed});
 }
 function snap(p){let best=null;for(const e of edges){const dx=e.b.x-e.a.x,dz=e.b.z-e.a.z,t=clamp(((p.x-e.a.x)*dx+(p.z-e.a.z)*dz)/(e.length*e.length),0,1),q={x:e.a.x+t*dx,z:e.a.z+t*dz},d=dist(p,q);if(!best||d<best.d)best={e,t,q,d}}return best}
 function route(from,to){
  const a=snap(from),b=snap(to);if(!a||!b||a.d>90||b.d>90)return null;
  const costs=new Map(),prev=new Map(),open=new Set(),ends=new Map();
  function seed(n,d,s){const time=d/s;if(time<(costs.get(n)?.time??Infinity)){costs.set(n,{time,d});open.add(n);prev.set(n,null)}}
  if(a.e.forward)seed(a.e.b,(1-a.t)*a.e.length,a.e.speed);if(a.e.backward)seed(a.e.a,a.t*a.e.length,a.e.speed);
  if(a.t<1e-6)seed(a.e.a,0,a.e.speed);if(a.t>1-1e-6)seed(a.e.b,0,a.e.speed);
  function endpoint(n,d){const time=d/b.e.speed;if(time<(ends.get(n)?.time??Infinity))ends.set(n,{time,d})}
  if(b.e.forward)endpoint(b.e.a,b.t*b.e.length);if(b.e.backward)endpoint(b.e.b,(1-b.t)*b.e.length);if(b.t<1e-6)endpoint(b.e.a,0);if(b.t>1-1e-6)endpoint(b.e.b,0);
  let winner=null;
  if(a.e===b.e&&((b.t>=a.t&&a.e.forward)||(b.t<=a.t&&a.e.backward))){const d=Math.abs(b.t-a.t)*a.e.length;winner={time:d/a.e.speed,d,node:null}}
  while(open.size){let n=null;for(const v of open)if(!n||costs.get(v).time<costs.get(n).time)n=v;open.delete(n);const c=costs.get(n);if(winner&&c.time>=winner.time)break;const end=ends.get(n);if(end&&c.time+end.time<(winner?.time??Infinity))winner={time:c.time+end.time,d:c.d+end.d,node:n};for(const e of n.edges){const time=c.time+e.length/e.speed;if(time<(costs.get(e.to)?.time??Infinity)){costs.set(e.to,{time,d:c.d+e.length});prev.set(e.to,n);open.add(e.to)}}}
  if(!winner)return null;const points=[b.q];for(let n=winner.node;n;n=prev.get(n))points.unshift({x:n.x,z:n.z});points.unshift(a.q);
  const clean=points.filter((q,i)=>!i||dist(q,points[i-1])>.04);return {points:clean,distance:winner.d+a.d+b.d,seconds:winner.time+(a.d+b.d)/3,access:a.d+b.d};
 }
 return {route};
}
export function directions(route,heading){
 if(!route?.points?.length)return {symbol:'•',text:'Ingen samanhengande rute',distance:0};
 const pts=route.points.filter((point,i,all)=>i===0||dist(all[i-1],point)>.04),steps=[];let total=0,last=0;
 const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 for(let i=1;i<pts.length;i++){
  total+=dist(pts[i-1],pts[i]);
  if(i>=pts.length-1||(steps.length&&total-last<12))continue;
  const corner=wrap(angle(pts[i],pts[i+1])-angle(pts[i-1],pts[i]));
  const a=pts[Math.max(0,i-3)],b=pts[Math.min(pts.length-1,i+3)];
  // Read a sharp corner from its own two legs. The broader chord is only
  // for gradual bends: a later switchback can reverse the chord's sign.
  const d=Math.abs(corner)>.63?corner:wrap(angle(pts[i],b)-angle(a,pts[i]));
  if(Math.abs(d)>.63){steps.push({symbol:d<0?'↱':'↰',text:d<0?'Ta til høgre':'Ta til venstre',distance:total});last=total}
 }
 const firstLeg=pts.slice(1).find(p=>dist(pts[0],p)>.04);
 if(firstLeg&&Math.abs(wrap(angle(pts[0],firstLeg)-heading))>2.25)return {symbol:'↶',text:'Snu når det er trygt',distance:0,steps};
 const next=steps[0]??{symbol:'↑',text:'Følg vegen til målet',distance:route.distance};return {...next,steps};
}

// Local guidance uses the same yaw convention as the road graph and steering.
// Positive yaw corresponds to ArrowLeft in the game.
export function offroadBearing(from,to,heading){
 const a=Math.atan2(to.x-from.x,to.z-from.z)-heading;
 const d=Math.atan2(Math.sin(a),Math.cos(a));
 return Math.abs(d)>2.2?'↶':d>.5?'↰':d<-.5?'↱':'↑';
}
// The road graph ends on the carriageway, not at a destination inside a plot.
export function approachDirections(route,position,goal){
 const end=route?.points?.at(-1);
 if(end&&goal&&dist(end,goal)>6&&dist(position,end)<12){
  return {symbol:offroadBearing(position,goal,position.yaw),text:'Ta av frå vegen mot målet',distance:0};
 }
 return directions(route,position.yaw);
}
export const distanceText=m=>m>=1000?(m/1000).toFixed(1).replace('.',',')+' km':Math.round(m)+' m';
export const timeText=s=>s<60?Math.max(0,Math.round(s))+' sek':Math.ceil(s/60)+' min';
export function poiKind(t){if(t.winter)return 'scenic';if(t.parking)return 'parking';if(t.meeting)return 'person';const s=t.label?.toLowerCase()??'';return /safehouse|heime/.test(s)?'home':/\bbir\b|gjenbruk/.test(s)?'bir':/stropshop|pimpmytrailer|benzen|verkstad|vask/.test(s)?'service':/sentrum|hamna|industri|rådhus|helse|skule/.test(s)?'town':t.landmark?'scenic':'other'}
export const poiStyle={parking:['P','#326d9a'],home:['H','#3571a2'],bir:['B','#387b54'],service:['S','#a66c32'],town:['●','#52677a'],scenic:['◆','#537e4e'],person:['P','#70568d'],other:['·','#687d88'],mission:['!','#9c5336']};
export function paintPin(ctx,x,y,t,active=false,size=8){const style={main:['◆','#b58313'],side:['?','#237db5'],activity:['⚑','#258353']};const [icon,color]=t.parking?poiStyle.parking:style[t.missionCategory]??poiStyle[t.mission?'mission':poiKind(t)];ctx.save();ctx.fillStyle=t.missionCategory?color:active?'#1265d6':color;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold '+Math.round(size*1.3)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(icon,x,y+.5);ctx.restore()}
let landscape=null;
export function paintLandscape(ctx,project,bounds){
 if(!landscape){const w=400,h=280,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=bounds.minX+(i+.5)/w*(bounds.maxX-bounds.minX),z=bounds.minZ+(j+.5)/h*(bounds.maxZ-bounds.minZ),wet=waterInfo(x,z),alt=ground(x,z),shade=clamp((ground(x-5,z-5)-ground(x+5,z+5))*1.9,-17,17),n=(j*w+i)*4;let rgb;if(wet<0)rgb=wet>-8?[143,190,208]:[133,181,207];else if(alt>95)rgb=[193,205,183];else if(alt>45)rgb=[173,196,158];else rgb=[207,221,194];for(let k=0;k<3;k++)im.data[n+k]=rgb[k]+(wet<0?0:shade);im.data[n+3]=255}g.putImageData(im,0,0);landscape=c;}
 const a=project(bounds.minX,bounds.minZ),b=project(bounds.maxX,bounds.minZ),d=project(bounds.minX,bounds.maxZ);ctx.save();ctx.transform((b[0]-a[0])/landscape.width,(b[1]-a[1])/landscape.width,(d[0]-a[0])/landscape.height,(d[1]-a[1])/landscape.height,a[0],a[1]);ctx.drawImage(landscape,0,0);ctx.restore();
 ctx.save();for(const h of golfHoles){const a=project(...h.tee),b=project(...h.green),edge=project(h.tee[0]+11,h.tee[1]);ctx.strokeStyle='#72a65d';ctx.lineWidth=Math.max(1,2*Math.hypot(edge[0]-a[0],edge[1]-a[1]));ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.fillStyle='#4c8a46';ctx.beginPath();ctx.arc(...b,Math.max(1,ctx.lineWidth*.34),0,Math.PI*2);ctx.fill()}ctx.restore();
}
export function paintNavigation(ctx,project,route,scale){if(!route?.points?.length)return;const pts=route.points.map(q=>project(q.x,q.z));ctx.save();ctx.lineJoin='round';ctx.lineCap='round';for(const [color,w] of [['#fff',7],['#2567d9',4.5]]){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.stroke()}let carry=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!d)continue;for(let pos=24-carry;pos<d;pos+=24){const x=a[0]+(b[0]-a[0])*pos/d,y=a[1]+(b[1]-a[1])*pos/d;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-3,-3);ctx.lineTo(1,0);ctx.lineTo(-3,3);ctx.stroke();ctx.restore()}carry=(carry+d)%24}ctx.restore()}
