// District detailing uses the existing tile batcher and clearance rules.
export function addTownDetails(api){
 const {pc,app,net,box,cone,add,mat,at,h,clear,occupy,stats,waterInfo,materials}=api;
 const {road,white,yellow,concrete,pave,wood,roof,glass,metal,dark,leaf,red,blue,cream,grey,green,orange,foam,rock}=materials;
 const turf=mat('Sports turf',[.20,.47,.19]),sand=mat('Sand and gravel',[.68,.60,.43]),hedge=mat('Hedge',[.23,.39,.16]),rubber=mat('Black rubber',[.045,.05,.05]),gold=mat('Hay',[.73,.57,.26]),teal=mat('Recycling green',[.07,.38,.22]);
 const c=document.createElement('canvas');c.width=1024;c.height=1024;const ctx=c.getContext('2d');
 const labels=['MATBUTIKK','KAFÉ','VERKSTAD','APOTEK','BAKERI','HOTELL','BIR','INN','UT','VEKT','TREVERK','METALL','RESTAVFALL','GLAS','FOSSEN','OMBRUK'];
 if(ctx.fillRect&&ctx.fillText){for(let i=0;i<labels.length;i++){const x=i%4*256,y=Math.floor(i/4)*256;ctx.fillStyle=i>=6&&i<=13?'#176343':'#243a49';ctx.fillRect(x+4,y+70,248,112);ctx.fillStyle='#f9f6e9';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.fillText(labels[i],x+128,y+137,232)}}
 const atlas=new pc.Texture(app.graphicsDevice,{width:1024,height:1024,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});atlas.setSource(c);const signs=mat('District sign atlas',[1,1,1]);signs.diffuseMap=atlas;signs.update();
 function sign(x,y,z,w,height,index,yaw=0){const dx=Math.cos(yaw)*w/2,dz=-Math.sin(yaw)*w/2,u=(index%4)/4,v=1-Math.floor(index/4)/4;add(signs,[x-dx,y-height/2,z-dz,x+dx,y-height/2,z+dz,x+dx,y+height/2,z+dz,x-dx,y+height/2,z-dz],[0,2,1,0,3,2,0,1,2,0,2,3],[u+.004,v-.18,u+.246,v-.18,u+.246,v-.068,u+.004,v-.068]);stats.signs++}
 function pad(x,z,w,d,m,offset=.10){const p=[],ix=[],nx=Math.ceil(w/3),nz=Math.ceil(d/3);for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const a=x-w/2+i*w/nx,b=z-d/2+j*d/nz;p.push(a,at(a,b)+offset,b)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}add(m,p,ix)}
 function post(x,z,height=1){const y=at(x,z);box(x,y+height/2,z,.16,height,.16,metal)}
 function bench(x,z){if(!clear(x,z,1.5))return;const y=at(x,z);box(x,y+.47,z,1.8,.12,.48,wood);box(x,y+.8,z+.19,1.8,.48,.09,wood);for(const dx of [-.67,.67])box(x+dx,y+.22,z,.11,.44,.37,metal);occupy(x,z,1.8,.6);stats.streetFurniture++}
 function tree(x,z){if(!clear(x,z,1.8))return;const y=at(x,z);box(x,y+1,z,.17,2,.17,wood);cone(x,y+1.1,z,1.5,2.5,leaf,9);occupy(x,z,.25,.25)}
 function parkedCar(x,z,yaw=0){if(!clear(x,z,2.7))return;const y=at(x,z),m=[blue,red,grey,cream][stats.parkedCars%4];box(x,y+.64,z,1.72,.65,4.1,m,yaw);box(x,y+1.11,z,1.45,.55,2.0,glass,yaw);box(x,y+1.43,z,1.44,.12,1.8,m,yaw);for(const a of [-1,1])for(const b of [-1,1]){const dx=a*.83,dz=b*1.35;box(x+dx*Math.cos(yaw)+dz*Math.sin(yaw),y+.30,z-dx*Math.sin(yaw)+dz*Math.cos(yaw),.24,.60,.60,rubber,yaw)}occupy(x,z,yaw===0?1.9:4.3,yaw===0?4.3:1.9);stats.parkedCars++}
 Object.assign(stats,{signs:0,streetFurniture:0,parkedCars:0,sportFields:stats.sportFields??0,detailPlots:0,containers:0,lookouts:0,roadMarkers:0,shelters:0,dockDetails:0});
 // Shop signs and awnings applied only to actual shop frontages.
 for(const [i,b] of api.buildings.entries()){
 const {x,z,w,d,y,H,kind}=b;
 if(kind==='shop'){sign(x,y+2.95,z-d/2-.20,Math.min(w-1,5.7),.85,i%6);for(let k=-w/2+1;k<w/2-1;k+=3){box(x+k,y+2.45,z-d/2-.82,.9,.14,1.4,i%2?cream:red);box(x+k,y+2.32,z-d/2-1.45,.9,.13,.10,cream)}
 for(const dx of [-w*.28,w*.28])if(clear(x+dx,z-d/2-3.4,1.0)){const xx=x+dx,zz=z-d/2-3.4;box(xx,at(xx,zz)+.34,zz,1.25,.68,.9,wood);cone(xx,at(xx,zz)+.68,zz,.58,.75,leaf);occupy(xx,zz,1.25,.9);stats.streetFurniture++}
 }else if(kind==='house'){
 box(x,y+.16,z-d/2-.48,1.6,.32,.9,concrete);box(x,y+H-.10,z-d/2-.22,w+.35,.11,.13,metal);box(x,y+H-.10,z+d/2+.22,w+.35,.11,.13,metal);
 // Small porch roof and window sills, visible at street level.
 box(x,y+2.15,z-d/2-.62,1.9,.16,1.25,roof);for(let a=-w/2+1.4;a<w/2-1;a+=2.8)box(x+a,y+1.02,z-d/2-.14,1.45,.09,.26,cream);
 const near=net.nearest(x,z);if(near&&near.d<38&&near.d>near.s.w/2+5){const dx=near.x-x,dz=near.z-z,L=Math.hypot(dx,dz);for(let j=5;j<L-near.s.w/2;j+=2){const xx=x+dx*j/L,zz=z+dz*j/L;if(clear(xx,zz,.7))pad(xx,zz,1.8,1.8,pave,.08)}}
 }else if(kind==='industrial'){for(let j=-w/2+2;j<w/2-1;j+=4)box(x+j,y+H*.70,z-d/2-.08,2.8,.65,.12,glass);box(x,y+H+.23,z,Math.min(w-3,18),.16,2.2,glass)}
 }
 // Town squares and roadside rest stops with useful views.
 for(const [x,z] of [[166,-64],[315,-85],[135,84],[-110,455],[-540,-240],[679,90]]){if(!clear(x,z,5))continue;pad(x,z,9,7,pave);bench(x-2,z);bench(x+2,z);tree(x,z+2.2);stats.lookouts++}
 // A full sports pitch fits only in a free plot; no change to driving network.
 let pitch=null;outer:for(const z of [-110,-75,-35,60,95])for(const x of [50,85,110,-50,-85]){if(clear(x,z,29)){pitch=[x,z];break outer}}
 if(pitch&&!stats.sportFields){const [x,z]=pitch;pad(x,z,46,29,turf,.14);function line(a,b,c,d){const dx=c-a,dz=d-b,L=Math.hypot(dx,dz),n=[-dz/L*.09,dx/L*.09],pts=[[a+n[0],b+n[1]],[c+n[0],d+n[1]],[a-n[0],b-n[1]],[c-n[0],d-n[1]]];const p=pts.flatMap(([u,v])=>[u,at(u,v)+.18,v]);add(white,p,[0,2,1,1,2,3,0,1,2,1,3,2])}for(const [a,b,c,d] of [[-22,-13,22,-13],[22,-13,22,13],[22,13,-22,13],[-22,13,-22,-13],[0,-13,0,13]])line(x+a,z+b,x+c,z+d);for(const s of [-1,1]){const xx=x+s*22;for(const dz of [-2,2])box(xx,at(xx,z+dz)+1,z+dz,.12,2,.12,white);box(xx,at(xx,z)+2,z,.12,.12,4,white)}stats.sportFields++}
 // Recycling infrastructure on the protected plot, outside the service road.
 const bays=[[-487,-63,10],[-477,-63,11],[-467,-63,12],[-457,-63,13],[-447,-63,10],[-437,-63,11],[-427,-63,12],[-417,-63,13],[-407,-63,10],[-397,-63,11]];
 for(const [x,z,label] of bays){if(Math.hypot(x+455,z+45)<7||net.nearest(x,z)?.d<6||!api.freeOfObstacles(x,z,2.4))continue;const y=at(x,z);box(x,y+1,z,4.4,2,3.2,label%2?teal:blue);box(x,y+2.1,z,4.6,.18,3.4,dark);sign(x,y+1.3,z-1.62,4.2,.65,label);occupy(x,z,4.6,3.4);stats.containers++}
 for(const [x,z,i] of [[-370,-34,6],[-490,-35,7],[-360,-145,8],[-419,-80,9]])if(api.freeOfObstacles(x,z,.6)&&net.nearest(x,z)?.d>4.5){post(x,z,2.3);sign(x,at(x,z)+2.0,z,2.8,1.05,i);occupy(x,z,.25,.25)}
 const reuseY=at(-473,-123);sign(-473,reuseY+4.7,-129.7,9,1.2,15);
 // Lay a flush weighbridge across the entrance straight, leaving no blocking gate.
 for(let x=-405;x<-389;x+=2)pad(x,-45,2,3.2,metal,.23);
 for(const z of [-48.1,-41.9])for(let i=0;i<16;i++)box(-405+i,h(-405+i,z)+.24,z,.55,.025,.12,yellow);
 // Parking pockets and stationary vehicles, deliberately outside public lanes.
 for(const [x,z] of [[169,-20],[169,25],[310,-25],[310,45],[-290,110],[-320,105],[-110,450],[680,110]]){if(!clear(x,z,4))continue;pad(x,z,6,6,road);for(const dx of [-2.7,2.7])box(x+dx,at(x+dx,z)+.16,z,.10,.025,5.8,white);parkedCar(x,z)}
 // Street-scale features: pavement, delineators and bus shelters.
 for(const path of net.paths){if(path.type==='ring'||path.type==='tunnel'||path.type==='bridge'||path.type==='private')continue;const pts=path.points;
 for(let i=8;i<pts.length-8;i+=6){const [x,z]=pts[i],a=pts[i-1],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=dz/L,nz=-dx/L;
 for(const side of [-1,1]){const xx=x+nx*side*(path.w/2+1.25),zz=z+nz*side*(path.w/2+1.25);if(!clear(xx,zz,.45))continue;const y=at(xx,zz);
 if(x>150&&x<330&&z>-175&&z<140){const q=pts[Math.min(i+5,pts.length-1)],len=Math.min(14,Math.hypot(q[0]-x,q[1]-z));if(len>3){const p=[xx-.62*nx,y+.10,zz-.62*nz,xx+.62*nx,y+.10,zz+.62*nz,xx+dx/L*len-.62*nx,at(xx+dx/L*len,zz+dz/L*len)+.10,zz+dz/L*len-.62*nz,xx+dx/L*len+.62*nx,at(xx+dx/L*len,zz+dz/L*len)+.10,zz+dz/L*len+.62*nz];add(pave,p,[0,2,1,1,2,3,0,1,2,1,3,2])}}
 else if(path.w>=9){box(xx,y+.50,zz,.12,1,.12,white);box(xx,y+.79,zz,.135,.19,.135,dark);box(xx,y+.79,zz-.075,.08,.10,.02,orange);stats.roadMarkers++}
 }}
 }
 // Accessible bus stops in pockets beyond the carriageway.
 for(const [x,z] of [[167,58],[143,-90],[-296,50],[-110,170],[677,40]]){if(!clear(x,z,3))continue;const y=at(x,z);pad(x,z,6,3,pave);for(const dx of [-2,2])for(const dz of [-.9,.9])box(x+dx,y+1.25,z+dz,.1,2.5,.1,metal);box(x,y+2.54,z,4.5,.16,2.3,roof);box(x,y+1.3,z+.92,4,.1,.08,metal);box(x,y+1.33,z+.92,4,2.3,.08,glass);box(x,y+.52,z+.4,3,.12,.55,wood);occupy(x,z,4.5,2.3);stats.shelters++}
 // More parked vehicles, positioned by sampled streets rather than in travel lanes.
 for(const path of net.paths){if(stats.parkedCars>=24||path.type==='bridge'||path.type==='ring'||path.type==='tunnel')continue;for(let i=10;i<path.points.length-10;i+=20){const [x,z]=path.points[i];if(!(x>145&&x<335&&z>-170&&z<140||x<-200&&z>0&&z<135))continue;const a=path.points[i-1],b=path.points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;const xx=x+dz/L*(path.w/2+4.8),zz=z-dx/L*(path.w/2+4.8);if(clear(xx,zz,4)){pad(xx,zz,5.8,6.2,road);parkedCar(xx,zz,Math.abs(dx)>Math.abs(dz)?Math.PI/2:0)}if(stats.parkedCars>=24)break}}
 // Marina: finger piers, mooring bollards, railings and lifebuoys; water-only props.
 for(const z of [-143,-95,-47,16,70]){const shoreX=405+20*Math.sin(z/105)+15*Math.sin(z/43);for(let i=0;i<4;i++){const x=shoreX+7+i*10;if(waterInfo(x,z)>-1)continue;box(x,.19,z+5,1.25,.22,9,wood);box(x,.61,z-1.4,.22,.68,.22,metal);box(x,.61,z+1.4,.22,.68,.22,metal);box(x,.75,z-1.4,.36,.10,.22,metal);stats.dockDetails+=4}}
 // Road-independent lake lookouts with picnic tables.
 for(const [x,z] of [[-110,395],[-112,495],[-565,360],[680,-95]])if(clear(x,z,3)){pad(x,z,5,4,sand);const y=at(x,z);box(x,y+.82,z,1.85,.12,.80,wood);for(const dx of [-.65,.65])box(x+dx,y+.40,z,.12,.8,.65,metal);for(const dz of [-.85,.85])box(x,y+.45,z+dz,1.8,.12,.35,wood);occupy(x,z,2,2.1);stats.streetFurniture++}
 // Farm field detail and rolled hay, not a new district or new roads.
 for(let i=0;i<16;i++){const x=-390+(i%4)*8,z=602+Math.floor(i/4)*8;if(!clear(x,z,2.2))continue;const y=at(x,z);box(x,y+.56,z,1.3,1.1,1.1,gold);occupy(x,z,1.3,1.1)}
}
