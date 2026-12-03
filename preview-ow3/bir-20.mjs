import {clip} from './road-surface-rx1.mjs?v=rx5';
// BIR Miljøpark: fictional dimensions, layout based on approved traffic plan.
// World X increases east/right; Z increases down in the north-up map.
export const stations=[
 {id:'reuse',label:'Gjenbruksbua',x:-412,z:-126,free:true},
 {id:'hazard',label:'Farleg avfall',x:-426,z:-126,free:true},
 {id:'ee',label:'EE-avfall',x:-440,z:-126,free:true},
 {id:'plastic',label:'Plastemballasje',x:-454,z:-126,free:true},
 {id:'paper',label:'Papp / papir',x:-468,z:-126,free:true},
 {id:'stone',label:'Stein',x:-480,z:-67,free:false},
 {id:'wood',label:'Trevirke',x:-465,z:-67,free:false},
 {id:'treated',label:'Impregnert trevirke',x:-450,z:-67,free:true},
 {id:'large',label:'Store gjenstandar',x:-435,z:-67,free:false},
 {id:'residual',label:'Restavfall',x:-420,z:-67,free:false},
 {id:'garden',label:'Hageavfall',x:-405,z:-67,free:false}
];
export const site={minX:-506,maxX:-364,minZ:-151,maxZ:-39,gateX:-379,gateZ:-39,gateWidth:12};
export const isPublic=(x,z)=>x>-504&&x<-366&&z>-149&&z<-39&&!(z>-49&&x<-392);
// Unloading pockets include the actual public travel lane, not the container wall.
export function stationZone(s,x,z){if(!s||!isPublic(x,z))return false;const dx=Math.abs(x-s.x);return dx<6.9&&(s.z<-100?z>=-139&&z<=-119:z>=-81&&z<=-61)}
export function stationDistance(p,s){return Math.min(...[[p.x,p.z],[p.tx,p.tz]].filter(([x,z])=>stationZone(s,x,z)).map(([x,z])=>Math.abs(x-s.x)+.15*Math.abs(z-s.z)),Infinity)}
export const atStation=(p,s)=>Math.abs(p.speed)<.45&&Number.isFinite(stationDistance(p,s));
export function nearestStation(p,preferred=null){if(Math.abs(p.speed)>=.45)return null;const hits=stations.filter(s=>atStation(p,s));return hits.find(s=>s.id===preferred?.id)??hits.sort((a,b)=>stationDistance(p,a)-stationDistance(p,b))[0]??null}
export function stationHint(p,s){if(!s)return 'Følg pila ut';if(atStation(p,s))return 'Klar til levering';if(stationZone(s,p.x,p.z)||stationZone(s,p.tx,p.tz))return 'Stopp heilt ved mottaket';return 'Køyr langs mottaket · '+s.label}

export function buildBIR({pc,app,box,add,mat,at,h,occupy,stats,net,design,materials:M}){
 const {road,white,yellow,concrete,metal,dark,grey,green,roof,glass,wood,red,orange,cream,rock,leaf}=M;
 const panel=mat('BIR corrugated steel',[.25,.31,.33]),bin=mat('BIR container green',[.12,.32,.24]),fence=mat('BIR fence',[.47,.53,.54]),drift=mat('BIR restricted apron',[.42,.43,.40]),apron=mat('BIR unloading concrete',[.52,.53,.49]);
 // Deterministic, seamless material variation; no added physical obstacles.
 function industrialTexture(m,base,kind){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),im=g.createImageData(128,128);let seed=203;for(let y=0;y<128;y++)for(let x=0;x<128;x++){seed=Math.imul(seed,1664525)+1013904223|0;const noise=((seed>>>0)/4294967296-.5)*20,rib=kind==='metal'?Math.cos(x*Math.PI/8)*13:0,seam=kind==='concrete'&&(x<2||y<2)?-28:0,stain=kind==='concrete'?Math.sin(x*Math.PI/64)*Math.sin(y*Math.PI/64)*8:0;for(let k=0;k<3;k++)im.data[(y*128+x)*4+k]=Math.max(0,Math.min(255,base[k]+noise+rib+seam+stain));im.data[(y*128+x)*4+3]=255}g.putImageData(im,0,0);const t=new pc.Texture(app.graphicsDevice,{width:128,height:128,format:pc.PIXELFORMAT_RGBA8,mipmaps:true,addressU:pc.ADDRESS_REPEAT,addressV:pc.ADDRESS_REPEAT,anisotropy:4});t.setSource(c);m.diffuseMap=t;m.diffuse.set(1,1,1);m.diffuseMapTiling.set(kind==='metal'?1:1/4,kind==='metal'?1:1/4);m.update()}
 industrialTexture(panel,[76,87,90],'metal');industrialTexture(bin,[40,79,62],'metal');industrialTexture(apron,[132,135,127],'concrete');industrialTexture(drift,[103,106,100],'concrete');stats.birMaterialPass=4;
 const signCanvas=document.createElement('canvas');signCanvas.width=2048;signCanvas.height=512;const ctx=signCanvas.getContext('2d');
 const titles=[...stations.map((s,i)=>String(i+1).padStart(2,'0')+'  '+s.label),'BIR MILJØPARK','INN ↑','UT ↓','KUN DRIFT','GRATISDEL'];
 const colors=['#137052','#a32b26','#225e9b','#a98113','#225e9b','#485356','#795133','#65522f','#674779','#434647','#306b38','#14523c','#14523c','#14523c','#9c3827','#14523c'];
 const short=['GJENBRUKSBUA','FARLEG AVFALL','EE-AVFALL','PLAST','PAPP / PAPIR','STEIN','TREVIRKE','IMPREGNERT TREVIRKE','STORE GJENSTANDAR','RESTAVFALL','HAGEAVFALL','BIR MILJØPARK','INN ↑','UT ↓','KUN DRIFT','GRATISDEL'];
 short.forEach((title,i)=>{const x=(i%4)*512,y=Math.floor(i/4)*128;ctx.fillStyle=colors[i];ctx.fillRect(x+4,y+4,504,120);ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeRect(x+8,y+8,496,112);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';let left=x+256,available=470;if(i<11){ctx.fillStyle='#ffdb8b';ctx.fillRect(x+15,y+16,82,96);ctx.fillStyle='#18221e';ctx.font='900 55px sans-serif';ctx.fillText(String(i+1),x+56,y+64);left=x+300;available=390}ctx.fillStyle='#fff';let size=58;do{ctx.font='900 '+size+'px sans-serif';if(ctx.measureText(title).width<=available)break;size-=2}while(size>30);ctx.fillText(title,left,y+64,available);});
 const tex=new pc.Texture(app.graphicsDevice,{width:2048,height:512,format:pc.PIXELFORMAT_RGBA8,mipmaps:true,anisotropy:8});tex.setSource(signCanvas);const signs=mat('BIR sign atlas 20',[1,1,1]);signs.diffuseMap=tex;signs.useLighting=false;signs.update();
 function sign(x,y,z,w,ht,index,face=-1){const dx=face*w/2,u=(index%4)/4,v=Math.floor(index/4)/4;add(signs,[x-dx,y-ht/2,z,x+dx,y-ht/2,z,x+dx,y+ht/2,z,x-dx,y+ht/2,z],[0,1,2,0,2,3],[u+.004,v+.240,u+.246,v+.240,u+.246,v+.010,u+.004,v+.010])}
 function solid(x,z,w,d,height,m){box(x,at(x,z)+height/2,z,w,height,d,m);occupy(x,z,w,d)}
 // Flush apron, excluding the road ribbons so two coplanar surfaces never fight.
 let apronTris=0;const step=1.6;for(let ix=Math.floor(-504/step);ix<Math.ceil(-366/step);ix++)for(let iz=Math.floor(-149/step);iz<Math.ceil(-39/step);iz++){const v=(a,b)=>{const x=a*step,z=b*step;return {x,z,d:design?design.pavementDistance(x,z):((net.nearest(x,z)?.d??100)-(net.nearest(x,z)?.s.w??0)/2)}};const a=v(ix,iz),b=v(ix+1,iz),c=v(ix,iz+1),d=v(ix+1,iz+1);for(const tri of [[a,c,b],[b,c,d]]){const poly=clip(tri,1.4,false);if(poly.length<3)continue;const p=poly.flatMap(q=>[q.x,at(q.x,q.z)+.06,q.z]),indices=[];for(let j=1;j<poly.length-1;j++)indices.push(0,j,j+1);if(indices.length){add(a.z>-49&&a.x<-392?drift:apron,p,indices);apronTris+=indices.length/3}}}stats.birApronTriangles=apronTris;
 // Central hall: delivery facade on upper (negative Z) side only.
 const X=-440,Z=-102,Y=at(X,Z),W=76,D=27,H=6.4;
 solid(X,Z+3,W,D-6,H,panel);
 box(X,Y+H-.2,Z,W+.8,.45,D+.8,roof);
 // Gabled roof with continuous ridge, proper outward face winding.
 const xl=X-W/2-.6,xr=X+W/2+.6,zt=Z-D/2-.6,zb=Z+D/2+.6,ey=Y+H,ry=ey+3;
 add(roof,[xl,ey,zt,xr,ey,zt,xl,ry,Z,xr,ry,Z,xl,ey,zb,xr,ey,zb],[0,2,1,1,2,3,2,4,3,3,4,5]);
 add(panel,[xl,ey,zt,xl,ey,zb,xl,ry,Z,xr,ey,zt,xr,ry,Z,xr,ey,zb],[0,1,2,3,4,5]);
 for(let i=0;i<5;i++){const s=stations[i],x=s.x,z=-115.5,y=at(x,z);box(x,y+2.5,z+2.6,11.5,5,.28,dark);box(x-6.4,y+2.7,z,.35,5.4,5.6,panel);box(x+6.4,y+2.7,z,.35,5.4,5.6,panel);box(x,y+5.25,z,12.8,1.1,.55,panel);sign(x,y+5.25,z-.31,12.2,2.1,i,-1);for(const off of [-5.7,5.7]){solid(x+off,z-2.8,.20,.20,1.1,yellow)}for(let j=0;j<4;j++){const xx=x-4+j*2.4;box(xx,y+.65,z+1.1,1.5,1.3,1.2,[wood,red,grey,cream,wood][i])}box(x,y+.15,z-4.7,11,.035,.12,yellow);for(const side of [-1,1]){box(x+side*5.92,y+2.65,z-.33,.11,4.9,.09,metal);box(x+side*5.6,y+4.4,z-.37,.40,.16,.24,cream)}for(let k=0;k<8;k++)box(x,y+.18+k*.28,z+2.43,11.15,.045,.055,metal)}
 sign(X,Y+4.6,Z+D/2+.23,16,2.3,11,1);
 // Containers face the public lane, with an inaccessible service strip behind.
 for(let i=5;i<stations.length;i++){const s=stations[i],x=s.x,z=-55,y=at(x,z),ww=10.5,dd=8;box(x,y+.25,z,ww,.5,dd,bin);for(const off of [-1,1])box(x+off*ww/2,y+1.35,z,.28,2.7,dd,bin);box(x,y+1.35,z+dd/2,ww,2.7,.28,bin);box(x,y+.65,z-dd/2,ww,1.3,.28,bin);occupy(x,z,ww,dd);sign(x,y+2.2,z-dd/2-.17,9.6,1.15,i,-1);// Visible steel reinforcements, worn loading lip and individual container numbers face the public lane.
 for(let k=0;k<7;k++){const xx=x-4.6+k*1.53;box(xx,y+.76,z-dd/2-.155,.085,1.12,.06,metal)}
 for(const side of [-1,1]){box(x+side*(ww/2-.18),y+1.38,z-dd/2-.16,.23,2.75,.11,metal);box(x+side*3.8,y+.33,z-dd/2-.16,.34,.18,.075,orange)}
 box(x,y+1.33,z-dd/2-.17,ww,.14,.23,metal);
 for(let j=0;j<9;j++){const xx=x-4+(j%3)*3,zz=z-2+Math.floor(j/3)*2,mm=[rock,wood,green,cream,grey,leaf][i-5];box(xx,y+.65+(j%2)*.18,zz,i===6||i===7?2.8:1.5,.65,1.2,mm,(j%3)*.27)}box(x,at(x,-62)+.17,-62,11,.035,.12,white)}
 // Solid collision strips follow fences, leaving exactly one shared two-lane portal.
 function barrier(x,z,w,d){box(x,at(x,z)+.23,z,w,.46,d,concrete);box(x,at(x,z)+1.05,z,w,1.25,d*.45,fence);occupy(x,z,w,d)}
 barrier(-506,-95,.5,112);barrier(-364,-95,.5,112);barrier(-435,-151,142,.5);barrier(-445.5,-39,121,.5);barrier(-368.5,-39,9,.5);
 barrier(-449,-48,114,.45);barrier(-392,-43.5,.45,9);sign(-443,at(-443,-48)+1.8,-48.3,7,1,14,-1);
 // Portal at x=-379. Clear height 5m and a full 12m opening.
 for(const x of [-385.5,-372.5])solid(x,-39,.65,.8,5.6,metal);
 box(-379,at(-379,-39)+5.6,-39,13.7,.6,.65,metal);sign(-379,at(-379,-39)+5.6,-38.63,11.5,1.55,11,1);
 sign(-376,at(-376,-39)+4.5,-38.62,3.5,.85,12,1);sign(-382,at(-382,-39)+4.5,-39.38,3.5,.85,13,-1);
 // Continuous edge lines follow the SAME sampled geometry as the road mesh.
 function marking(path,offset,width,m){for(let i=1;i<path.points.length;i++){const v=[];for(const j of [i-1,i]){const q=path.points[j],a=path.points[Math.max(0,j-1)],b=path.points[Math.min(path.points.length-1,j+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;for(const side of [-1,1]){const x=q[0]+nx*(offset+side*width/2),z=q[1]+nz*(offset+side*width/2);v.push(x,net.roadHeight(x,z,path.type)+.27,z)}}add(m,v,[0,2,1,1,2,3])}}
 for(const path of net.paths.filter(p=>p.type==='bir')){marking(path,path.w/2-.32,.16,white);marking(path,-path.w/2+.32,.16,white)}
 // Mark individual unloading pockets, never across the travel lane.
 for(const s of stations){const z=s.z<-100?-121.8:-62.5;for(const side of [-1,1]){const x=s.x+side*5.5;box(x,at(x,z)+.19,z,.13,.035,4.2,yellow)}}
 // One-way arrows on the actual road centerline, and two opposing portal arrows.
 function arrow(x,z,dx,dz){const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const nx=dz,nz=-dx,pt=(f,n)=>{const a=x+dx*f+nx*n,b=z+dz*f+nz*n;return [a,h(a,b)+.31,b]};const v=[...pt(-2,-.20),...pt(-2,.20),...pt(.5,-.20),...pt(.5,.20),...pt(.4,-.85),...pt(.4,.85),...pt(2,0)];add(white,v,[0,2,1,1,2,3,4,6,5])}
 for(const path of net.paths.filter(p=>p.type==='bir')){for(let i=5;i<path.points.length-4;i+=5){const a=path.points[i-1],b=path.points[i+1],q=path.points[i];if(q[1]>-63&&q[0]>-389)continue;arrow(q[0],q[1],b[0]-a[0],b[1]-a[1])}}
 arrow(-376,-34,0,-1);arrow(-382,-34,0,1);arrow(-376,-53,0,-1);arrow(-382,-53,0,1);
 for(const z of [-34,-30,-26])box(-379,h(-379,z)+.27,z,.13,.035,2,white);
 for(const [x,z] of [[-500,-143],[-370,-143],[-500,-76],[-368,-79]]){solid(x,z,.18,.18,6,metal);box(x,at(x,z)+6,z,.9,.18,.45,cream)}
 // Staff office and parking pocket, separated from the circulation lane.
 solid(-395,-55,7,7,3.4,grey);box(-395,at(-395,-55)+3.5,-55,7.5,.35,7.5,roof);
 for(const z of [-110,-104,-98,-92]){box(-393,at(-393,z)+.16,z,5,.025,.10,white)}box(-390.5,at(-390.5,-101)+.16,-101,.10,.025,18,white);
 stats.birPublicSignage=6;stats.birLoadingDetails=11;stats.birBuildings=2;stats.birAreaM2=142*112;stats.birStations=stations.length;stats.birContainers=6;
 return {stations,site,isPublic,atStation,nearestStation,stationZone,stationHint};
}
