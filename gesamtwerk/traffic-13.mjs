// Deterministic local traffic on directed road lanes. No external assets.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createTraffic(pc,root,net,lanes,height){
 const roads=lanes.lanes.filter(r=>r.kind==='road'&&r.roadType!=='private'&&r.lengths.at(-1)>45);
 const cars=[],palette=[[.17,.32,.55],[.68,.2,.15],[.78,.78,.73],[.22,.25,.27],[.52,.39,.23]];
 function mat(c){const m=new pc.StandardMaterial();m.diffuse.set(...c);m.update();return m}
 const glass=mat([.12,.21,.27]),rubber=mat([.08,.08,.09]),lights=mat([.9,.86,.7]),rear=mat([.7,.08,.05]);
 function part(parent,name,size,pos,m){const e=new pc.Entity(name);e.addComponent('render',{type:'box',material:m});e.setLocalScale(...size);e.setLocalPosition(...pos);parent.addChild(e);return e}
 function point(route,d){const [x,z]=lanes.target(route,d);return {x,z}}
 function pose(c){const q=point(c.route,c.d),a=point(c.route,Math.max(0,c.d-.7)),b=point(c.route,Math.min(c.route.lengths.at(-1),c.d+.7));c.x=q.x;c.z=q.z;c.yaw=Math.atan2(b.x-a.x,b.z-a.z);c.entity.setPosition(c.x,height(c.x,c.z)+.19,c.z);c.entity.setEulerAngles(0,c.yaw*180/Math.PI,0)}
 const available=roads.filter(r=>!/^r[WESN]$/.test(r.from)&&!/^r[WESN]$/.test(r.to));
 for(let i=0;i<Math.min(16,available.length);i++){const route=available[Math.floor(i*available.length/16)],entity=new pc.Entity('Traffic '+i);root.addChild(entity);const paint=mat(palette[i%palette.length]);part(entity,'body',[1.78,.65,4.1],[0,.62,0],paint);part(entity,'cabin',[1.52,.62,2.05],[0,1.2,-.2],glass);part(entity,'roof',[1.54,.12,1.9],[0,1.55,-.2],paint);for(const x of [-.81,.81])for(const z of [-1.25,1.25])part(entity,'wheel',[.23,.62,.62],[x,.33,z],rubber);for(const x of [-.62,.62]){part(entity,'headlamp',[.35,.18,.08],[x,.72,2.08],lights);part(entity,'tail',[.35,.18,.08],[x,.72,-2.08],rear)}const c={entity,route,d:route.lengths.at(-1)*(.25+(i%3)*.12),speed:0,x:0,z:0,yaw:0};pose(c);cars.push(c)}
 function next(c){const options=roads.filter(r=>r.from===c.route.to&&r.to!==c.route.from&&!/^r[WESN]$/.test(r.to));const back=roads.find(r=>r.from===c.route.to&&r.to===c.route.from);return options.find(r=>!cars.some(v=>v!==c&&v.route===r&&v.d<15))??back}
 function step(dt,player){if(!player)return;for(const c of cars){const L=c.route.lengths.at(-1),q=point(c.route,Math.min(L,c.d+8)),fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);let desired=Math.min(10,net.speedLimit(c.x,c.z)*.82,Math.sqrt(Math.max(0,2.6*(L-c.d-3))));for(const v of [...cars.filter(v=>v!==c),player,{x:player.tx,z:player.tz}]){const dx=v.x-c.x,dz=v.z-c.z,front=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);if(front>0&&front<24&&side<2.5)desired=Math.min(desired,Math.max(0,(front-6)*.65))}c.speed+=clamp(desired-c.speed,-5*dt,1.6*dt);c.d=Math.min(L-3,c.d+c.speed*dt);if(L-c.d<3.4&&c.speed<1){const n=next(c);if(n){const a=point(n,5);if(dist(a,player)>28&&!cars.some(v=>v!==c&&dist(a,v)<12)){c.route=n;c.d=5;c.speed=0}}}pose(c)}}
 return {step,cars,obstacles:(x,z)=>cars.filter(c=>Math.hypot(x-c.x,z-c.z)<12).map(c=>({x:c.x,z:c.z,hx:.9*Math.abs(Math.cos(c.yaw))+2*Math.abs(Math.sin(c.yaw)),hz:2*Math.abs(Math.cos(c.yaw))+.9*Math.abs(Math.sin(c.yaw))}))};
}
