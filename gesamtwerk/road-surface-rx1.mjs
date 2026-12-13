// Continuous signed-distance pavement union, with non-overlapping shoulder bands.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function clip(poly,limit,inside=true){
 const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=a.d-limit,db=b.d-limit,ok=inside?da<=0:da>=0,next=inside?db<=0:db>=0;
 if(ok)out.push(a);if(ok!==next){const t=da/(da-db);out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,d:limit})}}
 return out;
}
export function roadTiles(net,lanes,design,size=16){
 const tiles=new Set();const reserve=(x,z,r)=>{for(let i=Math.floor((x-r)/size);i<=Math.floor((x+r)/size);i++)for(let j=Math.floor((z-r)/size);j<=Math.floor((z+r)/size);j++)tiles.add(i+','+j)};
 for(const s of net.segments){const x=(s.a[0]+s.b[0])/2,z=(s.a[1]+s.b[1])/2;reserve(x,z,s.w/2+2.5+Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1])/2)}
 for(const t of lanes.turns)for(const [x,z] of t.pts)reserve(x,z,5);
 for(const n of design.junctions)reserve(n.x,n.z,n.r+3);
 return tiles;
}
export function bridgeDeck(net,x,z){const n=net.nearest?.(x,z);return n?.s.type==='bridge'&&n.d<=n.s.w/2+1.4?net.roadHeight(x,z,'bridge'):null}
export function roadElevation(net,h,x,z){return bridgeDeck(net,x,z)??h(x,z)}
export function buildRoadSurface({net,lanes,design,h,add,road,shoulder,stats}){
 const size=16,step=1.6,n=10,tiles=roadTiles(net,lanes,design,size),samples=new Map();let roadTriangles=0,vergeTriangles=0,vertices=0,rawVertices=0;
 function point(i,j){const key=i+','+j;if(samples.has(key))return samples.get(key);const x=i*step,z=j*step,v={x,z,d:design.pavementDistance(x,z)};samples.set(key,v);return v}
 const heights=new Map();
 function height(v){const key=v.x.toFixed(6)+','+v.z.toFixed(6);if(!heights.has(key))heights.set(key,roadElevation(net,h,v.x,v.z));return heights.get(key)}
 function emit(poly,p,ix,verge,lookup){if(poly.length<3)return;rawVertices+=poly.length;const indices=poly.map(v=>{const key=v.x.toFixed(6)+','+v.z.toFixed(6);if(lookup.has(key))return lookup.get(key);const i=p.length/3;lookup.set(key,i);p.push(v.x,height(v)+.19-(verge?.13*clamp(v.d/1.4,0,1):0),v.z);return i});for(let j=1;j<poly.length-1;j++){const a=poly[0],b=poly[j],c=poly[j+1],area=(b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z);if(area>1e-8&&new Set([indices[0],indices[j],indices[j+1]]).size===3){ix.push(indices[0],indices[j],indices[j+1]);if(verge)vergeTriangles++;else roadTriangles++}}}
 for(const key of tiles){const [a,b]=key.split(',').map(Number),p=[],ix=[],q=[],iq=[],pv=new Map(),qv=new Map();for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=point(a*n+i,b*n+j),v=point(a*n+i+1,b*n+j),w=point(a*n+i,b*n+j+1),t=point(a*n+i+1,b*n+j+1);for(const tri of [[u,w,v],[v,w,t]]){if(tri.every(v=>v.d>1.4))continue;emit(clip(tri,0),p,ix,false,pv);emit(clip(clip(tri,1.4),0,false),q,iq,true,qv)}}vertices+=(p.length+q.length)/3;if(ix.length)add(road,p,ix);if(iq.length)add(shoulder,q,iq)}
 Object.assign(stats,{continuousRoadTiles:tiles.size,roadSurfaceTriangles:roadTriangles,vergeTriangles,junctionTriangles:roadTriangles,junctionKerbM:0,roadVertices:vertices,roadRawVertices:rawVertices});
}
export function drivingCamera(pace,framing=0,reduced=false){
 const p=clamp(pace,0,1),m=reduced?0:p;return {distance:17-5.3*m+framing*2,height:13-7.4*m+framing*3,fov:61+8*m,look:1.2+5.5*m};
}
export function arcadeClock(dt,wall,expressive,factor=1.28){const base=Math.min(.25,Math.max(0,Number(dt)||0,Number(wall)||0));return expressive?Math.min(.40,base*factor):base}
