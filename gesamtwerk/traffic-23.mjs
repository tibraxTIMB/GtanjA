// Deterministic local traffic on directed road lanes. No external assets.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createTraffic(pc,root,net,lanes,height){
 const roads=lanes.lanes.filter(r=>r.kind==='road'&&r.roadType!=='private'&&r.roadType!=='bir'&&r.from!=='birGate'&&r.to!=='birGate');
 const cars=[],palette=[[.17,.32,.55],[.68,.2,.15],[.78,.78,.73],[.22,.25,.27],[.52,.39,.23]];
 function mat(c){const m=new pc.StandardMaterial();m.diffuse.set(...c);m.update();return m}
 const glass=mat([.12,.21,.27]),rubber=mat([.08,.08,.09]),lights=mat([.9,.86,.7]),rear=mat([.7,.08,.05]);
 function part(parent,name,size,pos,m){const e=new pc.Entity(name);e.addComponent('render',{type:'box',material:m});e.setLocalScale(...size);e.setLocalPosition(...pos);parent.addChild(e);return e}
 function point(route,d){const [x,z]=lanes.target(route,d);return {x,z}}
 function pose(c){const q=point(c.route,c.d),a=point(c.route,Math.max(0,c.d-.7)),b=point(c.route,Math.min(c.route.lengths.at(-1),c.d+.7));c.x=q.x;c.z=q.z;c.yaw=Math.atan2(b.x-a.x,b.z-a.z);c.entity.setPosition(c.x,height(c.x,c.z)+.19,c.z);c.entity.setEulerAngles(-Math.atan2(height(b.x,b.z)-height(a.x,a.z),Math.max(.01,dist(a,b)))*180/Math.PI,c.yaw*180/Math.PI,0)}
 const available=roads.filter(r=>r.lengths.at(-1)>75);
 for(let i=0;i<Math.min(16,available.length);i++){const route=available[Math.floor(i*available.length/16)],entity=new pc.Entity('Traffic '+i);root.addChild(entity);const paint=mat(palette[i%palette.length]);part(entity,'body',[1.78,.65,4.1],[0,.62,0],paint);part(entity,'cabin',[1.52,.62,2.05],[0,1.2,-.2],glass);part(entity,'roof',[1.54,.12,1.9],[0,1.55,-.2],paint);for(const x of [-.81,.81])for(const z of [-1.25,1.25])part(entity,'wheel',[.23,.62,.62],[x,.33,z],rubber);for(const x of [-.62,.62]){part(entity,'headlamp',[.35,.18,.08],[x,.72,2.08],lights);part(entity,'tail',[.35,.18,.08],[x,.72,-2.08],rear)}const c={entity,name:['Pendlar','Varelevering','Handletur','Lokaltrafikk'][i%4],temperament:[.78,.90,.96,.84][i%4],gap:[8,6,5,7][i%4],route,queue:[],junction:null,d:route.lengths.at(-1)*(.25+(i%3)*.12),speed:0,x:0,z:0,yaw:0};pose(c);cars.push(c)}
 // Join real directed lanes and turn curves without teleportation.
 const ring=lanes.lanes.find(r=>r.kind==='ring'),locks=new Map();
 const length=r=>r.lengths.at(-1);
 function nearestAlong(r,q){let best={d:0,error:Infinity};for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],f=clamp(((q[0]-a[0])*dx+(q[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1),err=Math.hypot(q[0]-a[0]-dx*f,q[1]-a[1]-dz*f);if(err<best.error)best={d:r.lengths[i-1]+f*(r.lengths[i]-r.lengths[i-1]),error:err}}return best}
 function piece(pts,kind='connector'){const lengths=[0];for(let i=1;i<pts.length;i++)lengths.push(lengths.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return {kind,pts,lengths}}
 function clip(r,a,b){const pts=[lanes.target(r,a)];for(let i=1;i<r.pts.length-1;i++)if(r.lengths[i]>a&&r.lengths[i]<b)pts.push(r.pts[i]);pts.push(lanes.target(r,b));return pts}
 function plan(c){const r=c.route,node=r.to;if(!node)return null;const options=roads.filter(q=>q.from===node&&q.to!==r.from);if(/^r[WESN]$/.test(node)&&ring){const entry=lanes.turns.find(q=>q.kind==='entry'&&q.node===node);const exits=lanes.turns.filter(q=>q.kind==='exit'&&q.node!==node);const exit=exits[(c.index??0)%Math.max(1,exits.length)],out=exit&&roads.find(q=>q.from===exit.node);if(entry&&exit&&out){const start=nearestAlong(r,entry.pts[0]),end=nearestAlong(out,exit.pts.at(-1)),ra=nearestAlong(ring,entry.pts.at(-1)).d,rb=nearestAlong(ring,exit.pts[0]).d,R=length(ring),arc=[];let delta=(rb-ra+R)%R;for(let d=0;d<delta;d+=1.5)arc.push(lanes.target(ring,ra+d));arc.push(lanes.target(ring,rb));return {at:start.d,node:'roundabout',pieces:[entry,piece(arc),exit],out,end:end.d}}}
 for(const out of options.slice().sort((a,b)=>((a.id+c.index)%7)-((b.id+c.index)%7))){let candidates=lanes.turns.filter(q=>q.node===node&&q.kind==='turn').map(q=>({q,a:nearestAlong(r,q.pts[0]),b:nearestAlong(out,q.pts.at(-1))})).filter(v=>v.a.error<.4&&v.b.error<.4).sort((a,b)=>a.a.error+a.b.error-b.a.error-b.b.error);if(candidates.length){const v=candidates[0];return {at:v.a.d,node,pieces:[v.q],out,end:v.b.d}}}
 // Straight continuation only if the two lane tangents agree.
 for(const out of options){const a=r.pts.at(-1),b=out.pts[0],pa=r.pts.at(-2),pb=out.pts[1],u=[a[0]-pa[0],a[1]-pa[1]],v=[pb[0]-b[0],pb[1]-b[1]],dot=(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)||1);if(dot>.94&&Math.hypot(a[0]-b[0],a[1]-b[1])<2)return {at:length(r),node,pieces:[piece([a,b])],out,end:0}}
 return null}
 cars.forEach((c,i)=>{c.index=i;c.plan=plan(c);if(c.plan)c.d=Math.min(c.d,Math.max(0,c.plan.at-12));pose(c)});
 function step(dt,player){if(!player)return;for(const c of cars){let route=c.route,L=length(route),P=c.plan,limit=c.junction?6:Math.min(11,net.speedLimit(c.x,c.z)*c.temperament),stop=P&&!c.junction?P.at:L;
 const blocked=P&&!c.junction&&(cars.some(v=>v!==c&&v.route===P.out&&Math.abs(v.d-P.end)<9)||locks.has(P.node)&&locks.get(P.node)!==c||Math.hypot(player.x-c.x,player.z-c.z)<15&&Math.hypot(player.x-route.pts.at(-1)[0],player.z-route.pts.at(-1)[1])<15);
 let desired=Math.min(limit,Math.sqrt(Math.max(0,3*(stop-c.d)+(P&&!blocked?9:0))));if(blocked)desired=Math.min(desired,Math.sqrt(Math.max(0,3*(stop-c.d-1))));
 const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);for(const v of [...cars.filter(v=>v!==c),player,{x:player.tx,z:player.tz}]){const dx=v.x-c.x,dz=v.z-c.z,front=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);if(front>0&&front<30&&side<2.6)desired=Math.min(desired,Math.max(0,(front-c.gap)*.65))}
 c.speed+=clamp(desired-c.speed,-6*dt,1.8*dt);c.d=Math.min(stop,c.d+c.speed*dt);
 if(P&&!c.junction&&!blocked&&c.d>=P.at-.15){locks.set(P.node,c);c.junction=P.node;c.queue=P.pieces.slice();c.route=c.queue.shift();c.d=0}
 else if(c.junction&&c.d>=L-.15){if(c.queue.length){c.route=c.queue.shift();c.d=0}else{locks.delete(c.junction);c.junction=null;c.route=P.out;c.d=P.end;c.plan=plan(c);if(c.plan&&c.plan.at<c.d)c.plan=null}}
 pose(c)}}
 return {step,cars,obstacles:(x,z)=>cars.filter(c=>Math.hypot(x-c.x,z-c.z)<12).map(c=>({x:c.x,z:c.z,hx:.9*Math.abs(Math.cos(c.yaw))+2*Math.abs(Math.sin(c.yaw)),hz:2*Math.abs(Math.cos(c.yaw))+.9*Math.abs(Math.sin(c.yaw))}))};
}
