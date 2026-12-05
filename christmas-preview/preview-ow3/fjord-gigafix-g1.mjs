// G1: fictional game-world tuning. No real-world road design claims.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function roadsideSites(paths,clear,waterInfo,nearJunction,{posts=false,limit=220}={}){
 const out=[];
 for(const path of paths){
 if(['ring','private','bir','bridge','tunnel'].includes(path.type)||posts&&path.w<6.8)continue;
 let last=-Infinity;
 for(let i=2;i<path.points.length-2;i++){
 const station=path.chain[i],margin=posts?22:18;
 if(station-last<(posts?31:20)||station<margin||path.chain.at(-1)-station<margin)continue;
 last=station;
 const [x,z]=path.points[i],a=path.points[i-1],b=path.points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
 if(len<.01||nearJunction(x,z))continue;
 for(const side of [-1,1]){
 const offset=path.w/2+(posts?1.65:3.4+(Math.sin(x*.07+z*.09+side)*.5+.5)*2.2);
 const u=x+side*dz/len*offset,v=z-side*dx/len*offset;
 if(waterInfo(u,v)<3||!clear(u,v,posts?.35:1.25))continue;
 out.push({x:u,z:v,yaw:Math.atan2(dx,dz),kind:Math.sin(u*.043+v*.072)>.30?'heather':'grass'});
 if(out.length>=limit)return out;
 }
 }
 }return out;
}
export function edgePair(segments,x,z){
 let d=Infinity,other=Infinity,edge=null,second=null;
 for(const s of segments){
 const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=clamp(((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1),0,1),v=Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)-s.w/2;
 if(s.edge===edge){d=Math.min(d,v);continue}
 if(s.edge===second){other=Math.min(other,v);if(other<d){[d,other]=[other,d];[edge,second]=[second,edge]}continue}
 if(v<d){other=d;second=edge;d=v;edge=s.edge}else if(v<other){other=v;second=s.edge}
 }return {d,other};
}
export function trafficCurveCap(c,point){
 let cap=Infinity;
 for(const d of [0,6,12,20,30]){
 const a=point(c.route,c.d+d),b=point(c.route,c.d+d+4),q=point(c.route,c.d+d+8);
 const u=Math.hypot(b[0]-a[0],b[1]-a[1]),v=Math.hypot(q[0]-b[0],q[1]-b[1]);
 if(u<.5||v<.5)continue;
 const turn=Math.atan2(q[0]-b[0],q[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1]);
 const k=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))/((u+v)/2);
 const target=Math.max(2,Math.sqrt(3.3/Math.max(.015,k)));
 cap=Math.min(cap,Math.sqrt(target*target+5.2*d));
 }return cap;
}
export function followingCap(distance,lead,speed,gap){const usable=Math.max(0,distance-Math.max(2,gap*.55)-Math.max(0,speed)*.4);return Math.sqrt(Math.max(0,lead)**2+4*usable)}
export function terrainGrip(surface,steer,handbrake,speed,enabled){if(!enabled||!['gravel','grass'].includes(surface))return 1;return 1+clamp(Math.abs(speed)/10,0,1)*clamp(Math.abs(steer),0,1)*(handbrake?.62:.27)}
export function rallyRack(angle,speed,surface,enabled){return enabled&&['grass','gravel'].includes(surface)?angle*(1+.14*(1-clamp(Math.abs(speed)/9,0,1))):angle}
export function climbAssist(torque,gravity,gas,speed){return torque+Math.max(0,gravity)*(.74+.21*(1-clamp(Math.abs(speed)/6,0,1)))*clamp(gas,0,1)}
export function sightCamera(speed,pace,zone,framing,reduced){const v=reduced?0:clamp(pace,0,1),s=reduced?0:clamp(Math.abs(speed)/7,0,1),b=clamp(zone,0,1),m=v+(Math.max(v,s)-v)*b;return {distance:17-5.3*m+framing*2,height:13-6.6*m+framing*3,fov:62+10*m,look:1+3.8*m}}
