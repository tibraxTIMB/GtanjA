// Road graphics and physical pavement use the same signed distance field.
// Fictional roads: gameplay dimensions, not certified road engineering.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function roadDesign(net,lanes,nodes){
 const junctions=Object.entries(nodes).filter(([n])=>!/^r[WESN]$/.test(n)).map(([name,[x,z]])=>({name,x,z,r:6.7}));
 const cells=new Map(),size=24,key=(x,z)=>Math.floor(x/size)+','+Math.floor(z/size);
 for(const n of junctions){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=key(n.x+a*size,n.z+b*size);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(n)}}
 function junctionDistance(x,z){let d=Infinity;for(const n of cells.get(key(x,z))??[])d=Math.min(d,Math.hypot(x-n.x,z-n.z)-n.r);return d}
 function patchDistance(x,z){return Math.min(lanes.nearestTurn(x,z)-2.65,junctionDistance(x,z))}
 function pavementDistance(x,z){const n=net.nearest(x,z);return Math.min(n?n.d-n.s.w/2:Infinity,patchDistance(x,z))}
 function nearJunction(x,z){return Math.hypot(x,z)<37||(cells.get(key(x,z))??[]).some(n=>Math.hypot(x-n.x,z-n.z)<15)||lanes.nearestTurn(x,z)<2.5}
 function speedLimit(x,z){return Math.min(net.speedLimit(x,z),lanes.nearestTurn(x,z)<8?8.9:Infinity)}
 return {junctions,patchDistance,pavementDistance,nearJunction,speedLimit};
}
export function buildRoadDetails({net,lanes,nodes,design,add,box,mat,h,at,materials,stats,waterInfo}){
 const {road,white,yellow,pave,concrete,metal,dark,red,cream}=materials;
 const curb=mat('Kerb stone',[.66,.68,.66]),paint=mat('Road marking',[.93,.94,.88]);
 const sample=(path,d)=>{const L=path.chain;d=clamp(d,0,L.at(-1));let a=0,b=L.length-1;while(b-a>1){const m=(a+b)>>1;if(L[m]<d)a=m;else b=m}const t=(d-L[a])/(L[b]-L[a]||1),p=path.points[a],q=path.points[b],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1;return {x:p[0]+dx*t,z:p[1]+dz*t,nx:dz/l,nz:-dx/l,dx:dx/l,dz:dz/l}};
 function strip(path,start,end,offset,width,m,raise=.255){
 const pts=[];for(let d=start;d<end;d+=1.5)pts.push(sample(path,d));pts.push(sample(path,end));for(let i=1;i<pts.length;i++){const p=[];for(const q of [pts[i-1],pts[i]])for(const side of [-1,1]){const x=q.x+q.nx*(offset+side*width/2),z=q.z+q.nz*(offset+side*width/2);p.push(x,net.roadHeight(x,z,path.type)+raise,z)}add(m,p,[0,2,1,1,2,3])}
 }
 // One non-overlapping tiled junction surface, clipped at the pavement boundary.
 // Marching triangles make curved edges without a carpet of crossing strips.
 const tiles=new Set(),tile=12,step=1.5;
 const reserve=(x,z,r)=>{for(let a=Math.floor((x-r)/tile);a<=Math.floor((x+r)/tile);a++)for(let b=Math.floor((z-r)/tile);b<=Math.floor((z+r)/tile);b++)tiles.add(a+','+b)};
 for(const t of lanes.turns)for(const [x,z] of t.pts)reserve(x,z,4);
 for(const n of design.junctions)reserve(n.x,n.z,n.r+2);
 let patchTriangles=0;
 function clipped(tri,p,ix){const poly=[];for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3];if(a.d<=0)poly.push(a);if((a.d<0)!==(b.d<0)){const f=a.d/(a.d-b.d);poly.push({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f})}}if(poly.length<3)return;const base=p.length/3;for(const v of poly)p.push(v.x,h(v.x,v.z)+.217,v.z);for(let j=1;j<poly.length-1;j++){ix.push(base,base+j,base+j+1);patchTriangles++}}
 for(const k of tiles){const [a,b]=k.split(',').map(Number),p=[],ix=[],g=[],n=tile/step;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=a*tile+i*step,z=b*tile+j*step;g.push({x,z,d:design.patchDistance(x,z)})}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=j*(n+1)+i;clipped([g[u],g[u+n+1],g[u+1]],p,ix);clipped([g[u+1],g[u+n+1],g[u+n+2]],p,ix)}if(ix.length)add(road,p,ix)}
 stats.junctionTriangles=patchTriangles;stats.markingRuns=0;stats.crossings=0;stats.yieldLines=0;stats.roundaboutArrows=0;stats.kerbMetres=0;
 // Arc-length road markings. Keep the middle of intersections clear.
 for(const path of net.paths){const length=path.chain.at(-1);if(path.type==='private')continue;
 for(let d=0;d<length-1;d+=3){const q=sample(path,d+1.5);if(path.type!=='ring'&&design.nearJunction(q.x,q.z))continue;for(const side of [-1,1])strip(path,d,Math.min(length,d+3),side*(path.w/2-.38),.13,white);stats.markingRuns+=2}
 if(path.type!=='ring'&&path.w>=8)for(let d=0;d+3<length;d+=9){const q=sample(path,d+1.5);if(design.nearJunction(q.x,q.z))continue;strip(path,d,d+3,0,.16,yellow);stats.markingRuns++}
 }
 // Distinct raised kerb ring: low enough that a deliberate shortcut remains possible.
 const ring=net.paths.find(p=>p.type==='ring'),L=ring.chain.at(-1);
 for(let d=0;d<L;d+=2){strip(ring,d,Math.min(d+2,L),-5.25,.32,curb,.285);stats.kerbMetres+=Math.min(2,L-d)}
 // Yield markings transverse to the incoming lane; no line across the circulating lane.
 for(const t of lanes.turns.filter(t=>t.kind==='entry')){
 const i=8,a=t.pts[i],b=t.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,fx=dx/l,fz=dz/l,nx=fz,nz=-fx;
 for(let j=-1;j<=1;j++){const x=a[0]+nx*j*1.15,z=a[1]+nz*j*1.15,pts=[[x+nx*.42,z+nz*.42],[x-nx*.42,z-nz*.42],[x-fx*.85,z-fz*.85]];const p=pts.flatMap(([x,z])=>[x,h(x,z)+.275,z]);add(paint,p,[0,1,2,0,2,1])}stats.yieldLines++;
 }
 // Direction arrows rendered on the single circulating lane.
 for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,x=24*Math.cos(a),z=24*Math.sin(a),fx=Math.sin(a),fz=-Math.cos(a),nx=fz,nz=-fx;
 const pt=(f,n)=>[x+fx*f+nx*n,h(x+fx*f+nx*n,z+fz*f+nz*n)+.277,z+fz*f+nz*n];
 add(paint,[...pt(-1.5,-.15),...pt(-1.5,.15),...pt(.4,-.15),...pt(.4,.15),...pt(.3,-.65),...pt(.3,.65),...pt(1.5,0)],[0,2,1,1,2,3,4,6,5,1,2,0,3,2,1,5,6,4]);stats.roundaboutArrows++}
 // Replace the previous arbitrary crossings by road-aligned zebra crossings.
 for(const name of ['town','quay','south','harbour']){const p=net.paths.find(p=>p.a===name&&p.type!=='bridge'&&p.type!=='tunnel');if(!p||p.chain.at(-1)<32)continue;const q=sample(p,19);if(waterInfo(q.x,q.z)<3)continue;
 for(let offset=-p.w/2+.75;offset<p.w/2-.4;offset+=1.15)strip(p,18,20.6,offset,.55,white,.273);stats.crossings++}
}
