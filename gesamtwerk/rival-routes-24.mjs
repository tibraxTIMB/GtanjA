// Directed, repeatable BIR itineraries. No reverse movement on internal loop.
const len=r=>r.lengths.at(-1),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function makeRivalRoute(lanes,goals){
 const roads=lanes.lanes.filter(r=>r.kind==='road'&&r.roadType!=='private'&&(!(r.roadType==='bir')||['birGate:birIn','birIn:birBack','birBack:birOut','birOut:birReturn','birReturn:birGate'].includes(r.from+':'+r.to)));
 const ring=lanes.lanes.find(r=>r.kind==='ring'),near=(r,q)=>{let best=0,e=Infinity;for(let i=0;i<r.pts.length;i++){let d=dist(r.pts[i],q);if(d<e){e=d;best=r.lengths[i]}}return {d:best,e}};
 function search(from,to,prev){const queue=[{node:from,prev,edges:[]}],seen=new Set();while(queue.length){const q=queue.shift(),key=q.prev+':'+q.node;if(seen.has(key))continue;seen.add(key);if(q.node===to&&q.edges.length)return q.edges;for(const r of roads){if(r.from!==q.node||r.to===q.prev||r.roadType==='bir'||r.to==='birGate')continue;queue.push({node:r.to,prev:q.node,edges:[...q.edges,r]})}}throw Error('No rival route '+from+' to '+to)}
 const edge=(a,b)=>{const r=roads.find(r=>r.from===a&&r.to===b);if(!r)throw Error('Missing rival road '+a+':'+b);return r};
 const loop=['birGate','birIn','birBack','birOut','birReturn','birGate'],edges=[],stops=[];
 for(const goal of goals){edges.push(edge('birJ','birGate'));for(let i=1;i<loop.length;i++)edges.push(edge(loop[i-1],loop[i]));stops.push({edge:edges.length-3,name:'BIR'});edges.push(edge('birGate','birJ'));const out=search('birJ',goal,'birGate');edges.push(...out);stops.push({edge:edges.length-1,name:goal});edges.push(...search(goal,'birJ',out.at(-1).from))}
 function quad(a,b,c){return Array.from({length:17},(_,i)=>{const t=i/16,u=1-t;return [0,1].map(k=>u*u*a[k]+2*u*t*b[k]+t*t*c[k])})}
 function join(a,b){const node=a.to;if(/^r[WESN]$/.test(node)&&ring){const entry=lanes.turns.find(q=>q.node===node&&q.kind==='entry'),exit=lanes.turns.find(q=>q.node===node&&q.kind==='exit');if(entry&&exit){const ra=near(ring,entry.pts.at(-1)).d,rb=near(ring,exit.pts[0]).d,R=len(ring),delta=(rb-ra+R)%R,pts=[...entry.pts];for(let d=0;d<delta;d+=1.3)pts.push(lanes.target(ring,ra+d));pts.push(lanes.target(ring,rb),...exit.pts);return {a:near(a,entry.pts[0]).d,b:near(b,exit.pts.at(-1)).d,pts}}}
 const candidates=lanes.turns.filter(q=>q.kind==='turn'&&q.node===node).map(q=>({q,a:near(a,q.pts[0]),b:near(b,q.pts.at(-1))})).filter(v=>v.a.e<1.8&&v.b.e<1.8).sort((x,y)=>x.a.e+x.b.e-y.a.e-y.b.e);if(candidates.length&&a.roadType!=='bir'&&b.roadType!=='bir'){const v=candidates[0];return {a:v.a.d,b:v.b.d,pts:v.q.pts}}
 const cut=Math.min(6,len(a)*.24,len(b)*.24),x=lanes.target(a,len(a)-cut),y=lanes.target(b,cut),p=a.pts.at(-1),q=b.pts[0];return {a:len(a)-cut,b:cut,pts:quad(x,[(p[0]+q[0])/2,(p[1]+q[1])/2],y)}}
 const joins=edges.map((e,i)=>join(e,edges[(i+1)%edges.length])),pts=[],marks=[],lengths=[];
 function append(p){if(!pts.length){pts.push(p);lengths.push(0)}else{const d=dist(pts.at(-1),p);if(d>.001){pts.push(p);lengths.push(lengths.at(-1)+d)}}}
 for(let i=0;i<edges.length;i++){const e=edges[i],a=joins[(i+edges.length-1)%edges.length].b,b=joins[i].a,start=Math.min(a,b),end=Math.max(a,b);append(lanes.target(e,start));for(let j=1;j<e.pts.length-1;j++)if(e.lengths[j]>start&&e.lengths[j]<end)append(e.pts[j]);append(lanes.target(e,end));for(const s of stops.filter(s=>s.edge===i))marks.push({d:lengths.at(-1),name:s.name});for(const p of joins[i].pts)append(p)}
 append(pts[0]);return {kind:'circuit',pts,lengths,marks,edges:edges.map(e=>e.from+':'+e.to)}
}
export function advanceStop(c,L){const stops=c.route.marks;const next=stops[c.stopIndex%stops.length];c.destination=next.name;c.stopD=next.d+(next.d<c.d?L:0)}
