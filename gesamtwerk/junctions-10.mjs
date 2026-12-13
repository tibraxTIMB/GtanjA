// Directed lane curves in metres. Right-hand traffic, single-lane roundabout.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const unit=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return [x/l,z/l]};
const offset=(p,d,w)=>[p[0]-d[1]*w,p[1]+d[0]*w];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function cubic(a,b,c,d){return Array.from({length:31},(_,i)=>{const t=i/30,u=1-t;return [0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])})}
export function minimumRadius(pts){let min=Infinity;for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1],ab=dist(a,b),bc=dist(b,c),ac=dist(a,c),cross=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));if(cross>1e-7)min=Math.min(min,ab*bc*ac/(2*cross))}return min}
export function makeLanes(net,nodes){
 const lanes=[],turns=[],ends={},rejected=[];const add=(pts,kind,meta={})=>{const r={id:lanes.length,pts,kind,...meta};lanes.push(r);return r};
 for(const p of net.paths){if(p.type==='ring')continue;for(const rev of [false,true]){
 const pts=rev?p.points.slice().reverse():p.points,from=rev?p.b:p.a,to=rev?p.a:p.b,shift=p.w<5?0:p.w*.24;
 const q=pts.map((v,i)=>offset(v,unit(pts[Math.max(0,i-1)],pts[Math.min(pts.length-1,i+1)]),shift));
 const r=add(q,'road',{from,to,width:p.w,roadType:p.type});
 (ends[from]??=[]).push({route:r,incoming:false});(ends[to]??=[]).push({route:r,incoming:true});
 }}
 // Correct circulation: west approach enters toward +Z.
 const ring=add(Array.from({length:193},(_,i)=>[24*Math.cos(-i*Math.PI/96),24*Math.sin(-i*Math.PI/96)]),'ring',{width:9});
 const arc=(r,fromEnd,L)=>{const p=r.pts,i=fromEnd?p.length-1:0,step=fromEnd?-1:1;let n=i,d=0;while(n+step>=0&&n+step<p.length&&d<L){d+=dist(p[n],p[n+step]);n+=step}return {p:p[n],d:unit(p[Math.max(0,n-1)],p[Math.min(p.length-1,n+1)])}};
 function connect(a,b,node,kind='turn',sign=0){const L=dist(a.p,b.p),k=clamp(L*.42,4,17),q=cubic(a.p,[a.p[0]+a.d[0]*k,a.p[1]+a.d[1]*k],[b.p[0]-b.d[0]*k,b.p[1]-b.d[1]*k],b.p);const r=add(q,kind,{node,sign,width:4.6,radius:minimumRadius(q)});turns.push(r);return r}
 for(const [node,ls] of Object.entries(ends)){
 const incoming=ls.filter(x=>x.incoming),outgoing=ls.filter(x=>!x.incoming);
 if(/^r[WESN]$/.test(node)){
 const [x,z]=nodes[node],theta=Math.atan2(z,x);
 for(const a of incoming){const t=theta-.68,b={p:[24*Math.cos(t),24*Math.sin(t)],d:[Math.sin(t),-Math.cos(t)]};connect(arc(a.route,true,18),b,node,'entry',-1)}
 for(const b of outgoing){const t=theta+.68,a={p:[24*Math.cos(t),24*Math.sin(t)],d:[Math.sin(t),-Math.cos(t)]};connect(a,arc(b.route,false,18),node,'exit',-1)}
 continue}
 for(const a of incoming)for(const b of outgoing){if(a.route.from===b.route.to)continue;
 const i0=arc(a.route,true,13),o0=arc(b.route,false,13),angle=wrap(Math.atan2(o0.d[0],o0.d[1])-Math.atan2(i0.d[0],i0.d[1]));if(Math.abs(angle)<.16)continue;
 // Keep existing good curves; extend only tight movements. Avoid fictitious U-turn guides.
 const oldL=dist(i0.p,o0.p),oldK=clamp(oldL*.42,4,17),old=cubic(i0.p,[i0.p[0]+i0.d[0]*oldK,i0.p[1]+i0.d[1]*oldK],[o0.p[0]-o0.d[0]*oldK,o0.p[1]-o0.d[1]*oldK],o0.p);
 let best={pts:old,radius:minimumRadius(old),cost:0};
 if(best.radius<8){for(const L of [16,20,24,28,32])for(const ratio of [.35,.45,.55,.65]){
 const i=arc(a.route,true,L),o=arc(b.route,false,L),k=clamp(dist(i.p,o.p)*ratio,4,25);
 const q=cubic(i.p,[i.p[0]+i.d[0]*k,i.p[1]+i.d[1]*k],[o.p[0]-o.d[0]*k,o.p[1]-o.d[1]*k],o.p),radius=minimumRadius(q);
 if(q.some(([x,z])=>net.wet(x,z)))continue;
 if(radius>best.radius)best={pts:q,radius,cost:L};
 if(radius>=8)break;
 } }
 if(best.radius<7.5){rejected.push({node,from:a.route.from,to:b.route.to,radius:best.radius});continue}
 const r=add(best.pts,'turn',{node,sign:Math.sign(angle),width:4.6,radius:best.radius});turns.push(r)
 }
 }
 const bins=new Map(),cell=20;
 for(const r of lanes){r.lengths=[0];for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],L=dist(a,b);r.lengths.push(r.lengths.at(-1)+L);if(L<1e-5)continue;const d=unit(a,b),s={r,i,a,b,d,L};for(let x=Math.floor((Math.min(a[0],b[0])-9)/cell);x<=Math.floor((Math.max(a[0],b[0])+9)/cell);x++)for(let z=Math.floor((Math.min(a[1],b[1])-9)/cell);z<=Math.floor((Math.max(a[1],b[1])+9)/cell);z++){const k=x+','+z;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(s)}}}
 function near(x,z){return bins.get(Math.floor(x/cell)+','+Math.floor(z/cell))??[]}
 function nearestTurn(x,z){let best=Infinity;for(const s of near(x,z)){if(s.r.kind==='road'||s.r.kind==='ring')continue;const t=clamp(((x-s.a[0])*s.d[0]+(z-s.a[1])*s.d[1])/s.L,0,1);best=Math.min(best,Math.hypot(x-s.a[0]-s.d[0]*t*s.L,z-s.a[1]-s.d[1]*t*s.L))}return best}
 function target(r,d){if(r.kind==='ring'){const L=r.lengths.at(-1);d=(d%L+L)%L}d=clamp(d,0,r.lengths.at(-1));let lo=0,hi=r.lengths.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(r.lengths[m]<d)lo=m;else hi=m}const t=(d-r.lengths[lo])/(r.lengths[hi]-r.lengths[lo]||1);return r.pts[lo].map((v,k)=>v+(r.pts[hi][k]-v)*t)}
 // Extend lookahead through a straight-through successor rather than chasing a lane endpoint.
 function ahead(r,d){const length=r.lengths.at(-1);if(r.kind==='ring'||d<=length)return target(r,d);const end=r.pts.at(-1),dir=unit(r.pts.at(-2),end);if(r.kind==='road'){let best=null;for(const n of lanes){if(n.kind!=='road'||n.from!==r.to||n.to===r.from)continue;const v=unit(n.pts[0],n.pts[1]),dot=v[0]*dir[0]+v[1]*dir[1],gap=dist(end,n.pts[0]);if(dot<.92||gap>4)continue;if(!best||dot-gap*.015>best.score)best={r:n,score:dot-gap*.015}}if(best)return target(best.r,Math.min(best.r.lengths.at(-1),d-length));}return [end[0]+dir[0]*Math.min(18,d-length),end[1]+dir[1]*Math.min(18,d-length)]}
 function guidance(p,manual=0,driverAssist=false,laneCenter=false){
 if(p.gear!==1||p.speed<.4)return null;const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw);let best=null;
 for(const s of near(p.x,p.z)){const alignment=fx*s.d[0]+fz*s.d[1];if(alignment<.48)continue;const t=clamp(((p.x-s.a[0])*s.d[0]+(p.z-s.a[1])*s.d[1])/s.L,0,1),d=Math.hypot(p.x-s.a[0]-s.d[0]*t*s.L,p.z-s.a[1]-s.d[1]*t*s.L);if(d>5)continue;
 const r=s.r,along=r.lengths[s.i-1]+t*s.L,remaining=r.lengths.at(-1)-along;if(driverAssist&&(r.kind==='turn'||r.kind==='exit')&&p.laneRoute!==r.id&&(Math.abs(manual)<.12||Math.sign(manual)!==r.sign))continue;
 let score=d+3.4*(1-alignment);if(r.kind==='turn'||r.kind==='exit'){if(Math.abs(manual)>.18&&Math.sign(manual)===r.sign)score-=1.7;else if(p.laneRoute!==r.id)score+=2.2}
 if(r.kind==='entry')score-=1.0;if(r.kind==='road'&&remaining<9&&/^r[WESN]$/.test(r.to))score+=3.8;
 if(p.laneRoute===r.id&&remaining>3)score-=laneCenter?2.0:1.1;if(laneCenter&&r.kind==='road'&&remaining<2)score+=1.4;
 if(!best||score<best.score)best={s,r,along,d,score}
 }
 if(!best){p.laneRoute=null;return null}p.laneRoute=best.r.id;
 const look=laneCenter?clamp(p.speed*.48+3.3,5.5,13.5):driverAssist?clamp(p.speed*.55+3.5,5,13):clamp(p.speed*.75+3,5,12),q=(laneCenter?ahead:target)(best.r,best.along+look),dx=q[0]-p.x,dz=q[1]-p.z,L=Math.hypot(dx,dz);if(L<1.4)return null;
 const error=wrap(Math.atan2(dx,dz)-p.yaw),angle0=Math.atan(2*2.65*Math.sin(error)/L),far=driverAssist?target(best.r,best.along+look+Math.min(5,p.speed*.25)):q,fx2=far[0]-p.x,fz2=far[1]-p.z,L2=Math.hypot(fx2,fz2),angle=driverAssist&&L2>1.4?.88*angle0+.12*Math.atan(2*2.65*Math.sin(wrap(Math.atan2(fx2,fz2)-p.yaw))/L2):angle0;
 if(laneCenter){const r=best.r,at=d=>ahead(r,best.along+d),radii=[];for(const d of [0,5,10,15]){const k=minimumRadius([at(d),at(d+4),at(d+8)]);if(Number.isFinite(k))radii.push(Math.sqrt(Math.max(0,9.2*k+2*3.2*d)))}const curveCap=Math.min(Infinity,...radii);return {angle:clamp(angle0,-.48,.48),kind:r.kind,route:r.id,distance:best.d,along:best.along,driverAssist,curveCap}}return {angle:clamp(angle,-.48,.48),kind:best.r.kind,route:best.r.id,distance:best.d,along:best.along,driverAssist};
 }
 return {lanes,turns,rejected,nearestTurn,guidance,target};
}
