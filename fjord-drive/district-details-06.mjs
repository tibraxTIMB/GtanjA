// District detailing uses the existing tile batcher and clearance rules.
export function addTownDetails(api){
 const {pc,app,net,box,cone,add,mat,at,h,clear,occupy,stats,waterInfo,materials}=api;
 const {road,white,yellow,concrete,pave,wood,roof,glass,metal,dark,leaf,red,blue,cream,grey,green,orange,foam,rock}=materials;
 const turf=mat('Sports turf',[.20,.47,.19]),sand=mat('Sand and gravel',[.68,.60,.43]),hedge=mat('Hedge',[.23,.39,.16]),rubber=mat('Black rubber',[.045,.05,.05]),gold=mat('Hay',[.73,.57,.26]),teal=mat('Recycling green',[.07,.38,.22]);
 const c=document.createElement('canvas');c.width=1024;c.height=1024;const ctx=c.getContext('2d');
 const labels=['MATBUTIKK','KAFÉ','VERKSTAD','APOTEK','BAKERI','HOTELL','BIR','INN','UT','VEKT','TREVERK','METALL','RESTAVFALL','GLAS','FOSSEN','HAMN'];
 if(ctx.fillRect&&ctx.fillText){for(let i=0;i<labels.length;i++){const x=i%4*256,y=Math.floor(i/4)*256;ctx.fillStyle=i>=6&&i<=13?'#176343':'#243a49';ctx.fillRect(x+4,y+70,248,112);ctx.fillStyle='#f9f6e9';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.fillText(labels[i],x+128,y+137,232)}}
 const atlas=new pc.Texture(app.graphicsDevice,{width:1024,height:1024,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});atlas.setSource(c);const signs=mat('District sign atlas',[1,1,1]);signs.diffuseMap=atlas;signs.update();
 function sign(x,y,z,w,height,index,yaw=0){const dx=Math.cos(yaw)*w/2,dz=-Math.sin(yaw)*w/2,u=(index%4)/4,v=1-Math.floor(index/4)/4;add(signs,[x-dx,y-height/2,z-dz,x+dx,y-height/2,z+dz,x+dx,y+height/2,z+dz,x-dx,y+height/2,z-dz],[0,2,1,0,3,2,0,1,2,0,2,3],[u+.004,v-.18,u+.246,v-.18,u+.246,v-.068,u+.004,v-.068]);stats.signs++}
 function pad(x,z,w,d,m,offset=.10){const p=[],ix=[],nx=Math.ceil(w/3),nz=Math.ceil(d/3);for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const a=x-w/2+i*w/nx,b=z-d/2+j*d/nz;p.push(a,at(a,b)+offset,b)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}add(m,p,ix)}
 function post(x,z,height=1){const y=at(x,z);box(x,y+height/2,z,.16,height,.16,metal)}
 function bench(x,z){if(!clear(x,z,1.5))return;const y=at(x,z);box(x,y+.47,z,1.8,.12,.48,wood);box(x,y+.8,z+.19,1.8,.48,.09,wood);for(const dx of [-.67,.67])box(x+dx,y+.22,z,.11,.44,.37,metal);occupy(x,z,1.8,.6);stats.streetFurniture++}
 function tree(x,z){if(!clear(x,z,1.8))return;const y=at(x,z);box(x,y+1,z,.17,2,.17,wood);cone(x,y+1.1,z,1.5,2.5,leaf,9);occupy(x,z,.25,.25)}
 function parkedCar(x,z,yaw=0){if(!clear(x,z,2.7))return;const y=at(x,z),m=[blue,red,grey,cream][stats.parkedCars%4];box(x,y+.64,z,1.72,.65,4.1,m,yaw);box(x,y+1.11,z,1.45,.55,2.0,glass,yaw);box(x,y+1.43,z,1.44,.12,1.8,m,yaw);for(const a of [-1,1])for(const b of [-1,1]){const dx=a*.83,dz=b*1.35;box(x+dx*Math.cos(yaw)+dz*Math.sin(yaw),y+.30,z-dx*Math.sin(yaw)+dz*Math.cos(yaw),.24,.60,.60,rubber,yaw)}occupy(x,z,yaw===0?1.9:4.3,yaw===0?4.3:1.9);stats.parkedCars++}
 Object.assign(stats,{signs:0,streetFurniture:0,parkedCars:0,sportFields:0,detailPlots:0,containers:0,lookouts:0});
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
 if(pitch){const [x,z]=pitch;pad(x,z,46,29,turf,.14);function line(a,b,c,d){const dx=c-a,dz=d-b,L=Math.hypot(dx,dz),n=[-dz/L*.09,dx/L*.09],pts=[[a+n[0],b+n[1]],[c+n[0],d+n[1]],[a-n[0],b-n[1]],[c-n[0],d-n[1]]];const p=pts.flatMap(([u,v])=>[u,at(u,v)+.18,v]);add(white,p,[0,2,1,1,2,3,0,1,2,1,3,2])}for(const [a,b,c,d] of [[-22,-13,22,-13],[22,-13,22,13],[22,13,-22,13],[-22,13,-22,-13],[0,-13,0,13]])line(x+a,z+b,x+c,z+d);for(const s of [-1,1]){const xx=x+s*22;for(const dz of [-2,2])box(xx,at(xx,z+dz)+1,z+dz,.12,2,.12,white);box(xx,at(xx,z)+2,z,.12,.12,4,white)}stats.sportFields++}
 // Recycling infrastructure on the protected plot, outside the service road.
 const bays=[[-445,-65,10],[-437,-65,11],[-429,-65,12],[-421,-65,13]];
 for(const [x,z,label] of bays){if(Math.hypot(x+455,z+55)<7||net.nearest(x,z)?.d<6||!api.freeOfObstacles(x,z,2.4))continue;const y=at(x,z);box(x,y+1,z,4.4,2,3.2,label%2?teal:blue);box(x,y+2.1,z,4.6,.18,3.4,dark);sign(x,y+1.3,z-1.62,4.2,.65,label);occupy(x,z,4.6,3.4);stats.containers++}
 for(const [x,z,i] of [[-410,-48,6],[-449,-48,7],[-395,-122,8]])if(api.freeOfObstacles(x,z,.6)&&net.nearest(x,z)?.d>4.5){post(x,z,2.3);sign(x,at(x,z)+2.0,z,2.8,1.05,i);occupy(x,z,.25,.25)}
 // Lay a flush weighbridge across the entrance straight, leaving no blocking gate.
 for(let x=-448;x<-438;x+=2)pad(x,-55,2,3.0,metal,.23);
 for(const z of [-58.1,-51.9])for(let i=0;i<10;i++)box(-448+i, h(-448+i,z)+.24,z,.55,.025,.12,yellow);
 // Parking pockets and stationary vehicles, deliberately outside public lanes.
 for(const [x,z] of [[169,-20],[169,25],[310,-25],[310,45],[-290,110],[-320,105],[-110,450],[680,110]]){if(!clear(x,z,4))continue;pad(x,z,6,6,road);for(const dx of [-2.7,2.7])box(x+dx,at(x+dx,z)+.16,z,.10,.025,5.8,white);parkedCar(x,z)}
 // Farm field detail and rolled hay, not a new district or new roads.
 for(let i=0;i<16;i++){const x=-390+(i%4)*8,z=602+Math.floor(i/4)*8;if(!clear(x,z,2.2))continue;const y=at(x,z);box(x,y+.56,z,1.3,1.1,1.1,gold);occupy(x,z,1.3,1.1)}
}
