// Road graphics and physical pavement use the same signed distance field.
// Fictional roads: gameplay dimensions, not certified road engineering.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function roadDesign(net,lanes,nodes,review=null){
 const junctions=Object.entries(nodes).filter(([n])=>!/^r[WESN]$/.test(n)).map(([name,[x,z]])=>{const edges=net.paths.filter(p=>p.type!=='ring'&&(p.a===name||p.b===name));return {name,x,z,r:Math.max(...edges.map(p=>p.w/2),2.4)+(edges.length===1?2.6:edges.length>2?.75:.15),degree:edges.length}});
 const cells=new Map(),size=24,key=(x,z)=>Math.floor(x/size)+','+Math.floor(z/size);
 for(const n of junctions){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=key(n.x+a*size,n.z+b*size);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(n)}}
 function junctionDistance(x,z){let d=Infinity;for(const n of cells.get(key(x,z))??[])d=Math.min(d,Math.hypot(x-n.x,z-n.z)-n.r);return d}
 function patchDistance(x,z){return Math.min(100,lanes.nearestTurn(x,z)-2.65,junctionDistance(x,z))}
 function pavementDistance(x,z){const n=net.nearest(x,z);return Math.min(n?n.d-n.s.w/2:Infinity,patchDistance(x,z))}
 function nearJunction(x,z){return Math.hypot(x,z)<37||(cells.get(key(x,z))??[]).some(n=>Math.hypot(x-n.x,z-n.z)<15)||lanes.nearestTurn(x,z)<2.5}
 function postedLimit(x,z){return review?review.postedLimit(x,z):net.speedLimit(x,z)}
 function speedLimit(x,z){return Math.min(postedLimit(x,z),lanes.nearestTurn(x,z)<8?8.9:Infinity)}
 return {junctions,patchDistance,pavementDistance,nearJunction,speedLimit,postedLimit};
}
export function buildRoadDetails({net,lanes,nodes,design,add,box,mat,h,at,materials,stats,waterInfo,clear,occupy,pc,app}){
 const {road,white,yellow,pave,concrete,metal,dark,red,cream}=materials;
 const curb=mat('Kerb stone',[.66,.68,.66]),paint=mat('Road marking',[.93,.94,.88]);
 const sample=(path,d)=>{const L=path.chain;d=clamp(d,0,L.at(-1));let a=0,b=L.length-1;while(b-a>1){const m=(a+b)>>1;if(L[m]<d)a=m;else b=m}const t=(d-L[a])/(L[b]-L[a]||1),p=path.points[a],q=path.points[b],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1;return {x:p[0]+dx*t,z:p[1]+dz*t,nx:dz/l,nz:-dx/l,dx:dx/l,dz:dz/l}};
 function strip(path,start,end,offset,width,m,raise=.255){
 const pts=[];for(let d=start;d<end;d+=1.5)pts.push(sample(path,d));pts.push(sample(path,end));for(let i=1;i<pts.length;i++){const p=[];for(const q of [pts[i-1],pts[i]])for(const side of [-1,1]){const x=q.x+q.nx*(offset+side*width/2),z=q.z+q.nz*(offset+side*width/2);p.push(x,net.roadHeight(x,z,path.type)+raise,z)}add(m,p,[0,2,1,1,2,3])}
 }
 // One non-overlapping tiled junction surface, clipped at the pavement boundary.
 // Marching triangles make curved edges without a carpet of crossing strips.
 const tiles=new Set(),tile=12,step=1;
 const reserve=(x,z,r)=>{for(let a=Math.floor((x-r)/tile);a<=Math.floor((x+r)/tile);a++)for(let b=Math.floor((z-r)/tile);b<=Math.floor((z+r)/tile);b++)tiles.add(a+','+b)};
 for(const t of lanes.turns)for(const [x,z] of t.pts)reserve(x,z,4);
 for(const n of design.junctions)reserve(n.x,n.z,n.r+2);
 let patchTriangles=0,edgeMetres=0;
 function clipped(tri,p,ix){const poly=[];for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3];if(a.d<=0)poly.push(a);if((a.d<0)!==(b.d<0)){const f=a.d/(a.d-b.d);poly.push({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f})}}if(poly.length<3)return;const edge=poly.filter(v=>v.d===undefined);if(edge.length===2){const [a,b]=edge,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,n=net.nearest(mx,mz);if(n&&n.d>n.s.w/2+.45&&Math.hypot(mx,mz)>30&&waterInfo(mx,mz)>1){const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L>.03){const k=.15/L,pts=[a.x-dz*k,h(a.x,a.z)+.25,a.z+dx*k,b.x-dz*k,h(b.x,b.z)+.25,b.z+dx*k,a.x+dz*k,h(a.x,a.z)+.25,a.z-dx*k,b.x+dz*k,h(b.x,b.z)+.25,b.z-dx*k];add(curb,pts,[0,1,2,1,3,2,0,2,1,1,2,3]);edgeMetres+=L}}}const base=p.length/3;for(const v of poly)p.push(v.x,h(v.x,v.z)+.217,v.z);for(let j=1;j<poly.length-1;j++){ix.push(base,base+j,base+j+1);patchTriangles++}}
 for(const k of tiles){const [a,b]=k.split(',').map(Number),p=[],ix=[],g=[],n=tile/step;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=a*tile+i*step,z=b*tile+j*step;g.push({x,z,d:design.patchDistance(x,z)})}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=j*(n+1)+i;clipped([g[u],g[u+n+1],g[u+1]],p,ix);clipped([g[u+1],g[u+n+1],g[u+n+2]],p,ix)}if(ix.length)add(road,p,ix)}
 stats.junctionTriangles=patchTriangles;stats.junctionKerbM=edgeMetres;stats.markingRuns=0;stats.crossings=0;stats.yieldLines=0;stats.roundaboutArrows=0;stats.kerbMetres=0;
 // Arc-length road markings. Keep the middle of intersections clear.
 for(const path of net.paths){const length=path.chain.at(-1);if(path.type==='private'||path.type==='bir')continue;
 for(let d=0;d<length-1;d+=3){const q=sample(path,d+1.5);if(path.type!=='ring'&&design.nearJunction(q.x,q.z))continue;for(const side of [-1,1]){const offset=side*(path.w/2-.38);if(path.type==='ring'&&lanes.nearestTurn(q.x+q.nx*offset,q.z+q.nz*offset)<3.1)continue;strip(path,d,Math.min(length,d+3),offset,.13,white);stats.markingRuns++}}
 if(path.type!=='ring'&&path.w>=6.8)for(let d=0;d+3<length;d+=9){const q=sample(path,d+1.5);if(design.nearJunction(q.x,q.z))continue;const a=sample(path,Math.max(0,d-12)),b=sample(path,Math.min(length,d+15)),grade=Math.abs(net.roadHeight(b.x,b.z,path.type)-net.roadHeight(a.x,a.z,path.type))/27,curve=Math.abs(a.dx*b.dz-a.dz*b.dx);strip(path,d,Math.min(length,d+(grade>.065||curve>.18||path.type==='tunnel'?9:3)),0,.16,yellow);stats.markingRuns++}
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
 // Clear, readable signs on the right verge. Single atlas, no external assets.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=640;const ctx=canvas.getContext('2d');
 const labels=['60','40','50','20','30','BIR','SENTRUM','HAMN','TUNNEL','FOSSEN','BRU','VIK','VIK','↻','!','70'];
 if(ctx.fillRect&&ctx.fillText){for(let i=0;i<labels.length;i++){const x=(i%4)*128,y=Math.floor(i/4)*160;ctx.save();ctx.translate(x+64,y+80);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineCap='round';
 if(i<5||i===15){ctx.beginPath();ctx.arc(0,0,52,0,Math.PI*2);ctx.fillStyle='#faf9f2';ctx.fill();ctx.strokeStyle='#bd292d';ctx.lineWidth=10;ctx.stroke();ctx.fillStyle='#161819';ctx.font='bold 60px sans-serif';ctx.fillText(labels[i],0,3)}
 else if(i===13){ctx.beginPath();ctx.arc(0,0,52,0,Math.PI*2);ctx.fillStyle='#145ba0';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();for(let j=0;j<3;j++){const a=j*Math.PI*2/3;ctx.save();ctx.rotate(a);ctx.strokeStyle='#fff';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,29,-1.35,.45);ctx.stroke();ctx.translate(29*Math.cos(.45),29*Math.sin(.45));ctx.rotate(.45+Math.PI/2);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-7,-10);ctx.lineTo(-7,10);ctx.closePath();ctx.fill();ctx.restore()}}
 else if(i===12){ctx.fillStyle='#fff8ee';ctx.strokeStyle='#bd292d';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-52,-37);ctx.lineTo(52,-37);ctx.lineTo(0,51);ctx.closePath();ctx.fill();ctx.stroke()}
 else if(i===8||i===10){ctx.fillStyle='#155b9a';ctx.fillRect(-54,-54,108,108);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(-51,-51,102,102);ctx.strokeStyle='#fff';ctx.lineWidth=8;ctx.beginPath();if(i===8){ctx.moveTo(-32,24);ctx.lineTo(-32,-4);ctx.bezierCurveTo(-32,-48,32,-48,32,-4);ctx.lineTo(32,24);ctx.moveTo(0,8);ctx.lineTo(0,35)}else{ctx.moveTo(-40,-5);ctx.lineTo(40,-5);ctx.moveTo(-30,30);ctx.lineTo(-30,5);ctx.moveTo(30,30);ctx.lineTo(30,5);ctx.moveTo(-40,-20);ctx.lineTo(40,-20)}ctx.stroke()}
 else{ctx.fillStyle='#f5d35b';ctx.fillRect(-59,-32,118,64);ctx.strokeStyle='#202020';ctx.lineWidth=3;ctx.strokeRect(-57,-30,114,60);ctx.fillStyle='#171717';ctx.font='bold 18px sans-serif';ctx.fillText(labels[i],0,0,112)}ctx.restore()}}

 const tex=new pc.Texture(app.graphicsDevice,{width:512,height:640,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});tex.setSource(canvas);const signMat=mat('Road sign atlas',[1,1,1]);signMat.diffuseMap=tex;signMat.opacityMap=tex;signMat.opacityMapChannel='a';signMat.alphaTest=.45;signMat.update();
 stats.roadSigns=0;stats.safetyRailM=0;
 function sign(path,d,reverse,index){const q=sample(path,d),dir=reverse?-1:1,nx=-q.nx*dir,nz=-q.nz*dir;let x=q.x+nx*(path.w/2+2.2),z=q.z+nz*(path.w/2+2.2);if(!clear(x,z,.55))return;const y=at(x,z),w=index<5||index>=12?.95:1.35,hh=w*1.25,dx=-q.nx*dir*w/2,dz=-q.nz*dir*w/2;box(x,y+1.1,z,.10,2.2,.10,metal);const u=(index%4)*.25,v=Math.floor(index/4)*160/640;add(signMat,[x-dx,y+1.75,z-dz,x+dx,y+1.75,z+dz,x+dx,y+1.75+hh,z+dz,x-dx,y+1.75+hh,z-dz],[0,1,2,0,2,3],[u+.006,v+.244,u+.244,v+.244,u+.244,v+.006,u+.006,v+.006]);occupy(x,z,.12,.12);stats.roadSigns++}
 for(const path of net.paths){const length=path.chain.at(-1);if(length<65||path.type==='ring'||path.type==='private'||path.type==='bir')continue;const limitIndex=d=>{const q=sample(path,d),v=design.postedLimit(q.x,q.z)*3.6;return v<=22?3:v<=32?4:v<=45?1:v<=55?2:v<=65?0:15};sign(path,22,false,limitIndex(22));sign(path,length-22,true,limitIndex(length-22));if(path.type==='tunnel'){sign(path,8,false,8);sign(path,length-8,true,8)}if(path.type==='bridge'){sign(path,8,false,10);sign(path,length-8,true,10)}if(/^r[WESN]$/.test(path.b)){sign(path,length-23,false,13);sign(path,length-12,false,12)}if(/^r[WESN]$/.test(path.a)){sign(path,23,true,13);sign(path,12,true,12)}
 // Short verge guardrail on elevated hills, never across junctions.
 if(path.type==='tunnel'||path.type==='bridge')continue;
 for(let d=25;d<length-25;d+=5){const q=sample(path,d+2.5);if(design.nearJunction(q.x,q.z)||waterInfo(q.x,q.z)<5)continue;for(const side of [-1,1]){const x=q.x+q.nx*side*(path.w/2+1.15),z=q.z+q.nz*side*(path.w/2+1.15),y=h(q.x,q.z);const outer=at(x+q.nx*side*7,z+q.nz*side*7);if(y-outer<2.5||!clear(x,z,.35))continue;const a=sample(path,d),b=sample(path,d+5);const ax=a.x+a.nx*side*(path.w/2+1.15),az=a.z+a.nz*side*(path.w/2+1.15),bx=b.x+b.nx*side*(path.w/2+1.15),bz=b.z+b.nz*side*(path.w/2+1.15);const ay=at(ax,az)+.68,by=at(bx,bz)+.68;add(metal,[ax,ay-.12,az,bx,by-.12,bz,bx,by+.12,bz,ax,ay+.12,az],[0,1,2,0,2,3,0,2,1,0,3,2]);box(x,at(x,z)+.37,z,.13,.74,.13,metal);occupy(x,z,.12,.12);stats.safetyRailM+=5}}
 }

}
