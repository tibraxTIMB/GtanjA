import {blendedRoadHeight} from './flow-world-rx5.mjs';
import {buildRoadSurface,bridgeDeck} from './road-surface-rx1.mjs';
import {streetLife} from './street-life-117.mjs';
import {makeRoadReview} from './road-review-65.mjs';
import {createScenicLife,nightLevel} from './culture-life-64.mjs';
import {styleAt} from './culture-style-51.mjs';
import {sightAudit,boundsXZ,distanceToBounds} from './culture-visibility-50.mjs';
import {planLaybys,renderLaybys} from './scenic-layby-48.mjs';
import {buildCulture} from './cultural-world-47.mjs';
import {population,backgroundPopulation,characterRoster,characterIds} from './living-34.mjs';
import {createPeople,createElk} from './people-34.mjs';
import {createTownLife} from './town-life-31.mjs';
import {createWildlife} from './wildlife-30.mjs';
import {buildCityFacilities} from './city-build-28.mjs';
import {facilities,facilityTargets,reserved,makeFacilityGrade,facilityRoad} from './city-sites-27.mjs';
import {createBirStaff} from './town-npc-32.mjs';
import {buildBIR} from './bir-20.mjs';
import {buildCivic} from './civic-11.mjs';
import {landscapeLift,materialLift} from './landscape-16.mjs';
import {roadDesign,buildRoadDetails} from './road-design-19.mjs';
import {createTraffic} from './traffic-30.mjs?v=oriented1';
import {makeLanes} from './junctions-10.mjs';
import {addTownDetails} from './district-details-19.mjs';
import {makeNetwork,ground,waterInfo,nodes,destinations,spawn,bounds,civicSites} from './town-plan-19.mjs';
// Tile-batched original geometry, no paid assets. XZ plane, Y up.
export function buildFjord(pc,app){
 const root=new pc.Entity('Fjord world');app.root.addChild(root);const net=makeNetwork({engineering:true,junctionEngineering:true}),lanes=makeLanes(net,nodes),review=makeRoadReview(net,{visibility:true}),design=roadDesign(net,lanes,nodes,review),obstacles=[],buildings=[],batches=new Map(),stats={tunnelM:0,bridges:0,waterfalls:0,birBuildings:0,houses:0,shops:0,warehouses:0,trees:0,boats:0,lamps:0,details:0};
 const mats={};function mat(name,rgb,gloss=.25){const m=new pc.StandardMaterial();m.name=name;m.diffuse.set(...rgb);m.gloss=gloss;m.update();mats[name]=m;return m}
 const grass=mat('Meadow',[.31,.46,.23]),forest=mat('Forest floor',[.21,.33,.16]),rock=mat('Rock',[.40,.43,.41]),snow=mat('Snow',[.84,.90,.92]),road=mat('Asphalt',[.23,.25,.27]),shoulder=mat('Gravel',[.55,.52,.43]),white=mat('White paint',[.94,.93,.85]),yellow=mat('Yellow paint',[.96,.74,.18]),concrete=mat('Concrete',[.58,.60,.58]),pave=mat('Paving',[.66,.64,.59]),water=mat('Fjord and lake',[.13,.39,.52],.8),foam=mat('Water ripples',[.41,.66,.72],.7),wood=mat('Timber',[.33,.24,.16]),roof=mat('Slate',[.20,.23,.26]),redRoof=mat('Tile',[.40,.19,.13]),glass=mat('Glass',[.15,.25,.32],.8),metal=mat('Steel',[.60,.65,.68],.5),dark=mat('Dark trim',[.08,.10,.12]),leaf=mat('Leaves',[.28,.48,.18]),pine=mat('Pine',[.12,.30,.16]),flowers=mat('Blossom',[.79,.31,.47]),red=mat('Red paint',[.64,.15,.11]),blue=mat('Blue paint',[.13,.29,.44]),ochre=mat('Ochre',[.82,.60,.24]),cream=mat('Cream',[.88,.85,.73]),grey=mat('Grey',[.62,.66,.65]),brick=mat('Brick',[.53,.26,.19]),green=mat('Sage',[.48,.60,.43]),orange=mat('Orange',[.95,.40,.08]),lining=mat('Tunnel lining',[.43,.46,.48]),tunnelLight=mat('Tunnel lights',[1,.90,.66]),fallWater=mat('Cascade',[.63,.85,.91],.65);tunnelLight.emissive.set(1,.83,.45);tunnelLight.update();fallWater.emissive.set(.13,.21,.24);fallWater.update();
 function grain(m,base,amp,period){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),im=ctx.createImageData(128,128);let n=912;for(let i=0;i<128*128;i++){n=Math.imul(n,1664525)+1013904223|0;const v=((n>>>0)/4294967296-.5)*amp;for(let k=0;k<3;k++)im.data[i*4+k]=Math.max(0,Math.min(255,base[k]+v));im.data[i*4+3]=255}ctx.putImageData(im,0,0);const t=new pc.Texture(app.graphicsDevice,{width:128,height:128,format:pc.PIXELFORMAT_RGBA8,mipmaps:true,addressU:pc.ADDRESS_REPEAT,addressV:pc.ADDRESS_REPEAT,anisotropy:4});t.setSource(c);m.diffuseMap=t;m.diffuse.set(1,1,1);m.diffuseMapTiling.set(1/period,1/period);m.update()}
 grain(grass,[81,121,58],32,5);grain(forest,[56,86,43],30,5);grain(rock,[112,117,116],40,8);grain(road,[57,62,65],28,3);grain(shoulder,[134,126,105],45,3);grain(water,[38,96,130],12,9);grain(fallWater,[155,207,220],65,.7);
 function add(m,p,ix,uv=null){const x=p[0],z=p[2],key=m.name+'|'+Math.floor(x/160)+'|'+Math.floor(z/160);let b=batches.get(key);if(!b||b.p.length/3+p.length/3>60000){b={m,p:[],ix:[],uv:[]};batches.set(key+'|'+batches.size,b);batches.set(key,b)}const off=b.p.length/3;for(let i=0;i<p.length;i+=3){b.p.push(p[i],p[i+1],p[i+2]);b.uv.push(uv?uv[i/3*2]:p[i],uv?uv[i/3*2+1]:p[i+2])}for(const i of ix)b.ix.push(i+off)}
 function box(x,y,z,w,h,d,m,yaw=0){const p=[],ix=[],uv=[],c=Math.cos(yaw),s=Math.sin(yaw),v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];for(const [fi,f] of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]].entries()){const n=p.length/3;for(const k of f){const [a,b,t]=v[k],u=a*w/2,q=t*d/2;p.push(x+c*u+s*q,y+b*h/2,z-s*u+c*q);uv.push(fi<2?u:fi<4?q:u,fi<4?b*h/2:q)}ix.push(n,n+1,n+2,n,n+2,n+3)}add(m,p,ix,uv);stats.details++}
 function cone(x,y,z,r,h,m,n=7){const p=[x,y+h,z,x,y,z],ix=[];for(let i=0;i<n;i++){const a=i*Math.PI*2/n;p.push(x+r*Math.cos(a),y,z+r*Math.sin(a))}for(let i=0;i<n;i++){const a=2+i,b=2+(i+1)%n;ix.push(0,b,a,1,a,b)}add(m,p,ix);stats.details++}
 // Irregular tapered foliage, shared material and tile batches; no extra entities.
 function crown(x,y,z,r,H,m,phase){const p=[],ix=[],n=9,levels=[[0,.58],[.15,1],[.47,.72],[.78,.39],[1,.025]];for(let j=0;j<levels.length;j++){const [v,k]=levels[j];for(let i=0;i<n;i++){const a=i*Math.PI*2/n,rr=r*k*(1+.12*Math.sin(i*2.4+phase+j*.75));p.push(x+rr*Math.cos(a),y+H*v,z+rr*Math.sin(a))}}for(let j=0;j<levels.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,a+n,b,b,a+n,b+n)}add(m,p,ix);stats.details++}
 function beam(a,b,w,h,m){const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||.01;box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,l,m,Math.atan2(dx,dz))}
 function mesh(m,p,ix,uv){add(m,p,ix,uv)}
 const litWindow=mat('Village window light',[.15,.25,.32],.5),litLamp=mat('Village lamp light',[.88,.85,.73],.3);const facilityGrade=makeFacilityGrade(net);
 const parcels=civicSites.map(s=>({...s,y:net.terrain(s.x,s.z)}));
 function at(x,z){let y=net.terrain(x,z);for(const p of parcels){const d=Math.max(Math.abs(x-p.x)-p.w/2,Math.abs(z-p.z)-p.d/2),f=Math.max(0,Math.min(1,1-d/5));if(f>0&&design.pavementDistance(x,z)>1)y=y+(p.y-y)*f}return design.pavementDistance(x,z)>.3?facilityGrade(x,z,y):y}
 const h=(x,z)=>bridgeDeck(net,x,z)??(design.pavementDistance(x,z)<=.3?blendedRoadHeight(net,x,z,net.height(x,z)):at(x,z));const traffic=createTraffic(pc,root,net,lanes,h),parking=traffic.parkingCorridors();stats.parkingSurfaceM2=parking.tiles.length;
 materialLift({pc,app,materials:{road,wood,roof,redRoof,concrete,brick,rock,grass,forest,water,glass,fallWater},stats});

 // 2.5m terrain grid. Shared sample positions at every tile boundary.
 for(let tx=-750;tx<800;tx+=100)for(let tz=-350;tz<750;tz+=100){const p=[],ix=[],n=41;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=tx+i*2.5,z=tz+j*2.5;p.push(x,at(x,z)-.06-.27*Math.max(0,Math.min(1,(3.3-design.pavementDistance(x,z))/2.5)),z)}for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const k=j*n+i;ix.push(k,k+n,k+1,k+1,k+n,k+n+1)}const center=at(tx+50,tz+50);mesh(center>42?forest:grass,p,ix)}
 mesh(water,[-800,-.10,-400,1100,-.10,-400,-800,-.10,850,1100,-.10,850],[0,2,1,1,2,3]);
 // Distant mountain ridges: irregular connected triangles, not isolated cones.
 for(const [x0,z0,dx,dz,cols,rows,seed] of [[-1050,840,30,28,65,13,1],[820,-450,27,35,16,45,2],[-1150,-420,24,30,17,43,3]]){const p=[],r=[],s=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=i/(cols-1),b=j/(rows-1),t=Math.sin(Math.PI*a)*Math.sin(Math.PI*b),height=Math.pow(Math.max(0,t),.5)*(130+95*Math.sin(i*.37+seed)**2+44*Math.sin(j*.92+i*.15)**2);p.push(x0+i*dx,height-3,z0+j*dz)}for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){let k=j*cols+i;for(const tri of [[k,k+cols,k+1],[k+1,k+cols,k+cols+1]])(tri.reduce((sum,v)=>sum+p[v*3+1],0)/3>157?s:r).push(...tri)}mesh(rock,p,r);if(s.length)mesh(snow,p,s)}
 function normal(pts,i){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [dz/l,-dx/l]}
 function strip(pts,w,m,offset,type,lateral=0){for(let i=1;i<pts.length;i++){const p=[];for(const j of [i-1,i]){const [nx,nz]=normal(pts,j);for(const k of [-1,1]){const x=pts[j][0]+nx*(lateral+k*w/2),z=pts[j][1]+nz*(lateral+k*w/2);p.push(x,net.roadHeight(x,z,type)+offset,z)}}add(m,p,[0,2,1,1,2,3])}}
 // One continuous terrain surface. No coplanar verge overlays or opposite-winding triangles.
 for(const path of net.paths){const {points:pts,w,type}=path;if(type==='bridge')stats.bridges++;// Pavement generated once as a continuous union below.
 
 
 if(type==='bridge'){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=net.roadHeight(x,z,type);if(waterInfo(x,z)<0){box(x,y-.35,z,w+2.8,.95,l+.25,concrete,Math.atan2(dx,dz));if(i%8===0)box(x,(y+at(x,z))/2-.6,z,2.2,Math.max(1,y-at(x,z)-.8),2.8,concrete)}if(waterInfo(x,z)<2&&i>4&&i<pts.length-4)for(const sign of [-1,1]){const px=x+sign*dz/l*(w/2+.55),pz=z-sign*dx/l*(w/2+.55);box(px,y+.78,pz,.18,.28,l+.12,metal,Math.atan2(dx,dz));if(i%4===0){box(px,y+.44,pz,.18,.88,.18,metal);obstacles.push({x:px,z:pz,hx:.13,hz:.13})}}}}
 }
 // Through tunnel: arched interior, rock-covered outer shell, road remains continuous.
 for(const path of net.paths.filter(p=>p.type==='tunnel')){
 const pts=path.points,w=path.w,first=4,last=pts.length-5;stats.tunnelM=path.chain[last]-path.chain[first];
 const rings=12;
 for(let i=first+1;i<=last;i++){
 const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
 for(let k=0;k<rings;k++){
 const p=[],q=[];for(const j of [i-1,i]){const [nx,nz]=normal(pts,j),y=path.elevations[j]+.20;for(const t of [k,k+1]){const angle=t*Math.PI/rings,rx=Math.cos(angle)*(w/2+.65),ry=3.2+Math.sin(angle)*4.2;p.push(pts[j][0]+nx*rx,y+ry,pts[j][1]+nz*rx);q.push(pts[j][0]+nx*Math.cos(angle)*(w/2+3),y+3.2+Math.sin(angle)*7.3,pts[j][1]+nz*Math.cos(angle)*(w/2+3))}}
 add(lining,p,[0,1,2,1,3,2]);add(lining,p.slice(),[0,2,1,1,2,3]);add(rock,q,[0,1,2,1,3,2]);add(rock,q.slice(),[0,2,1,1,2,3]);
 }
 for(const side of [-1,1]){const x=(a[0]+b[0])/2+side*dz/l*(w/2+.6),z=(a[1]+b[1])/2-side*dx/l*(w/2+.6),y=(path.elevations[i-1]+path.elevations[i])/2;box(x,y+1.65,z,.36,3.3,l+.12,lining,Math.atan2(dx,dz));if(i%2===0)obstacles.push({x,z,hx:.18,hz:.18});if(i%5===0)box(x-side*dz/l*.45,y+3.6,z+side*dx/l*.45,.28,.15,1.5,tunnelLight,Math.atan2(dx,dz))}
 if(i===first+1||i===last){const j=i===last?last:first,[x,z]=pts[j],y=path.elevations[j];for(let k=0;k<rings;k++){const angle=(k+.5)*Math.PI/rings,[nx,nz]=normal(pts,j);box(x+nx*Math.cos(angle)*(w/2+.65),y+3.2+Math.sin(angle)*4.2,z+nz*Math.cos(angle)*(w/2+.65),1.35,1.25,1.35,concrete)}}
 }
 }

 stats.curvedTurns=lanes.turns.length;stats.rejectedTurns=lanes.rejected.length;stats.minTurnRadius=Math.min(...lanes.turns.map(t=>t.radius));
 // Continuous intersection surfaces; preserve roundabout's central island.
 function disc(x,z,r,m,offset=.21){const p=[x,h(x,z)+offset,z],ix=[];for(let i=0;i<40;i++){const a=i*Math.PI/20,xx=x+r*Math.cos(a),zz=z+r*Math.sin(a);p.push(xx,h(xx,zz)+offset,zz)}for(let i=0;i<40;i++)ix.push(0,1+(i+1)%40,1+i);add(m,p,ix)}
 
 disc(0,0,18.8,pave,.215);disc(0,0,17.0,grass,.24);
 let seed=8302;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 // Low, traversable island: crossing is a traffic violation rather than an invisible collision.
 const civicPlot=(x,z,r=0)=>parcels.some(p=>Math.abs(x-p.x)<p.w/2+r+5&&Math.abs(z-p.z)<p.d/2+r+5)||parcels.some(p=>Math.abs(z-p.z)<6+r&&x>Math.min(p.x,72)-r&&x<Math.max(p.x,72)+r);
 const birPlot=(x,z,r=0)=>x>-506-r&&x<-364+r&&z>-151-r&&z<-39+r;
 let culture=null,scenic=[];function clear(x,z,r){if(scenic.some(s=>s.has(x,z,r))||culture?.reserved(x,z,r)||parking.intersects(x,z,r)||reserved(x,z,r)||civicPlot(x,z,r)||birPlot(x,z,r)||design.pavementDistance(x,z)<r+.35||Math.hypot(x,z)<19+r||waterInfo(x,z)<r+1||net.nearest(x,z)&&net.nearest(x,z).d<net.nearest(x,z).s.w/2+r)return false;return !obstacles.some(o=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r)}
 function occupy(x,z,w,d){obstacles.push({x,z,hx:w/2,hz:d/2})}
 buildRoadSurface({net,lanes,design,h,add,road,shoulder,stats});
 buildRoadDetails({net,lanes,nodes,design,add,box,mat,h,at,materials:{road,white,yellow,pave,concrete,metal,dark,red,cream},stats,waterInfo,clear,occupy,pc,app});
 function building(x,z,w,d,floors,m,kind){if(!clear(x,z,Math.hypot(w,d)/2+1))return false;const y=at(x,z),H=floors*2.75+0.4;box(x,y-.45,z,w+.5,1.1,d+.5,concrete);box(x,y+H/2,z,w,H,d,m);occupy(x,z,w,d);buildings.push({x,z,w,d,y,H,kind});
 if(kind==='industrial'||kind==='shop'){box(x,y+H+.16,z,w+.5,.32,d+.5,roof);box(x,y+H+.45,z,w+.55,.36,.18,metal);if(kind==='industrial'){for(let a=-w/2+3;a<w/2-1;a+=6){box(x+a,y+1.8,z-d/2-.04,3.9,3.5,.10,dark);for(let j=0;j<5;j++)box(x+a,y+.4+j*.65,z-d/2-.11,3.8,.035,.03,metal)}box(x,y+H+.7,z,2.1,1.1,2.1,metal)}else{box(x,y+.2,z-d/2-2,w,.18,4,pave);box(x,y+2.6,z-d/2-.65,w,.16,1.5,red);for(let a=-w/2+2;a<w/2-1;a+=3.5){box(x+a,y+1.5,z-d/2-.045,2.7,2.2,.09,glass);box(x+a,y+2.7,z-d/2-.10,2.8,.18,.13,cream)}}}
 else {const style=styleAt(x,z),hh=w*style.pitch,rr=rnd()<.4?redRoof:roof,p=[x-w/2-.35,y+H,z-d/2-.35,x+w/2+.35,y+H,z-d/2-.35,x,y+H+hh,z-d/2-.35,x-w/2-.35,y+H,z+d/2+.35,x+w/2+.35,y+H,z+d/2+.35,x,y+H+hh,z+d/2+.35];add(rr,p,[0,2,1,3,4,5,0,3,5,0,5,2,1,2,5,1,5,4]);box(x+w*.25,y+H+hh*.65,z+d*.2,.65,1.5,.65,brick);box(x,y+.95,z-d/2-.06,.95,1.9,.11,wood)}
 for(let f=0;f<floors;f++){if(f===0&&kind!=='house')continue;for(let a=-w/2+1.4;a<w/2-1;a+=2.8)for(const sign of [-1,1]){box(x+a,y+1.75+f*2.75,z+sign*(d/2+.055),1.30,1.30,.11,cream);box(x+a,y+1.75+f*2.75,z+sign*(d/2+.12),1.05,1.05,.06,kind==='house'?litWindow:glass);if(kind==='house'){const s=styleAt(x,z);box(x+a,y+1.75+f*2.75,z+sign*(d/2+.16),.05,1.05,.03,cream);if(s.shutters)for(const k of [-1,1])box(x+a+k*.81,y+1.75+f*2.75,z+sign*(d/2+.09),.27,1.16,.08,green);if(s.planters&&f===0){box(x+a,y+1.04,z+sign*(d/2+.22),1.15,.23,.34,wood);for(let i=0;i<3;i++)box(x+a-.32+i*.32,y+1.22,z+sign*(d/2+.23),.17,.17,.15,flowers)}}}for(let b=-d/2+1.4;b<d/2-1;b+=3.2)for(const sign of [-1,1])box(x+sign*(w/2+.07),y+1.75+f*2.75,z+b,.13,1.1,1.05,glass)}
 stats[kind==='industrial'?'warehouses':kind==='shop'?'shops':'houses']++;return true}
 const civic=buildCivic({pc,app,sites:civicSites,box,cone,add,mat,at,occupy,stats,materials:{road,pave,concrete,white,wood,roof,glass,metal,dark,red,cream,brick,green,leaf},design,waterInfo});
 const palette=[cream,red,ochre,grey,green,brick];
 for(const [x,z] of [[350,-130],[350,-90],[350,-50],[350,30],[350,70],[350,108],[295,-150],[295,-112]])if(clear(x,z,14)){civic.apartment(x,z,17,16,3+Math.floor(rnd()*3));}
 const city=buildCityFacilities({pc,app,net,design,box,cone,add,mat,at,h,occupy,clear,stats,buildings,waterInfo,parking,materials:{road,pave,concrete,white,yellow,wood,roof,glass,metal,dark,red,blue,cream,grey,green,orange,leaf,brick,rock}});
 for(let x=-287;x<-196;x+=48)for(let z=30;z<122;z+=53)building(x,z,30,24,2,grey,'industrial');
 for(let x=-500;x<-325;x+=58)for(let z=36;z<115;z+=48)building(x,z,34,24,2,grey,'industrial');
 for(const zone of [[-285,-155,-155,-45],[-165,-85,32,105],[-570,-480,-135,-25],[180,335,365,555],[675,740,-100,120]])for(let x=zone[0];x<zone[1];x+=24)for(let z=zone[2];z<zone[3];z+=26){const xx=x+(rnd()-.5)*8,zz=z+(rnd()-.5)*8;if(building(xx,zz,8+rnd()*3,8+rnd()*3,1+(rnd()>.6?1:0),palette[Math.floor(rnd()*palette.length)],'house')){if(clear(xx+8,zz,2))cone(xx+8,at(xx+8,zz),zz,1.8,3.2,leaf)}}
 // Infill blocks: protect roads, civic parcels, water and existing obstacles.
 let infill=0;
 for(const zone of [[-310,-155,-305,-165],[-165,-35,-320,-160],[-170,-25,105,230],[-575,-455,-245,-140],[185,325,200,350],[345,445,225,420],[650,755,130,265]]){
 for(let x=zone[0];x<zone[1]&&infill<100;x+=19)for(let z=zone[2];z<zone[3]&&infill<100;z+=20){
  const nearest=net.nearest(x,z);if(!nearest||nearest.d>85||waterInfo(x,z)<12)continue;
  const rise=Math.max(Math.abs(at(x+5,z)-at(x-5,z)),Math.abs(at(x,z+5)-at(x,z-5)));
  if(rise>2.8)continue;
  if(building(x,z,8+(infill%3),8+(infill%2),1+(infill%4===0?1:0),palette[infill%palette.length],'house'))infill++;
 }}
 stats.infillHouses=infill;
 const bir=buildBIR({pc,app,box,add,mat,at,h,occupy,stats,net,materials:{road,white,yellow,concrete,metal,dark,grey,green,roof,glass,wood,red,orange,cream,rock,leaf}});
 // Waterfall west of the lakeside road: rocky ledge, ribbons and plunge pool.
 const fx=-153,fz=437,fy=at(fx,fz);for(let j=0;j<7;j++){const z=fz-7+j*2.4;box(fx+3,fy+7,z,9,15+(j%3),3.0,rock);occupy(fx+3,z,8,2.8)}
 for(let i=0;i<8;i++){const z=fz-5+i*1.3,p=[fx+1,fy+15,z,fx+1,fy+15,z+1.2,fx-4,fy+6,z-.2,fx-4,fy+6,z+1.5,fx-9,Math.max(.2,fy-2),z-.5,fx-9,Math.max(.2,fy-2),z+1.7];add(fallWater,p,[0,1,2,1,3,2,2,3,4,3,5,4,0,2,1,1,2,3,2,4,3,3,4,5],p.filter((_,j)=>j%3!==0).reduce((a,v,j)=>{if(j%2===0)return [...a];return [...a,v*.35,p[Math.floor(j/2)*3+1]*.24]},[]))}
 for(let j=0;j<12;j++)box(fx-10-j*.4,Math.max(.04,fy-2.1),fz-6+j,3,.04,.5,foam);stats.waterfalls=1;
 // Parking bays, bollards, street furniture and crossings near downtown.
 for(const [x,z] of [[185,-155],[295,25],[-285,110],[-215,35]]){if(!clear(x,z,7))continue;box(x,at(x,z)+.08,z,15,.15,10,road);for(let i=0;i<6;i++)box(x-7+i*2.8,at(x-7+i*2.8,z)+.18,z,.12,.04,9,white)}
 for(const path of net.paths){if(path.type==='ring')continue;const pts=path.points;for(let i=10;i<pts.length-8;i+=18){const [nx,nz]=normal(pts,i),x=pts[i][0]+nx*(path.w/2+2),z=pts[i][1]+nz*(path.w/2+2);if(waterInfo(x,z)<1||!clear(x,z,.35))continue;if((x>100&&x<350&&z<150)||x<-150&&x>-520&&z>0&&z<150){const y=at(x,z);box(x,y+2.7,z,.14,5.4,.14,metal);box(x,y+5.3,z,.9,.14,.23,metal);box(x,y+5.2,z,.55,.06,.22,litLamp);stats.lamps++}}}
 
 // Working waterfront scenery: continuous quay edge, floating docks, boat hulls.
 for(let z=-160;z<=110;z+=18){const x=405+20*Math.sin(z/105)+15*Math.sin(z/43)-2;box(x,.18,z,9,.65,18.1,concrete);box(x-3.8,.7,z,.24,.45,18,metal)}
 for(const z of [-143,-95,-47,16,70]){const x=405+20*Math.sin(z/105)+15*Math.sin(z/43);box(x+20,.23,z,43,.46,3.4,wood);for(let i=0;i<4;i++){const xx=x+7+i*10;box(xx,.27,z+5,3.0,.58,7.6,cream);box(xx,.77,z+5,2.1,.46,3.3,i%2?blue:red);box(xx,2.9,z+5,.09,4.9,.09,metal);add(cream,[xx,1.1,z+4.9,xx,5,z+4.9,xx,1.1,z+1.9],[0,1,2,2,1,0]);stats.boats++}}
 // Storage containers and silos on the industrial plots, with road clearance.
 for(let x=-490;x<-210;x+=25)for(const z of [18,115])if(clear(x,z,4)){box(x,at(x,z)+1.3,z,6.1,2.6,2.5,rnd()>.5?red:blue);for(let i=0;i<8;i++)box(x-2.8+i*.8,at(x,z)+1.3,z+1.27,.055,2.4,.06,metal);occupy(x,z,6.1,2.5)}
 // W17–W28: preserve built parcels and traffic corridors; reserve the new landscape before further scenery.
 culture=buildCulture({pc,app,root,net,clear,at,waterInfo,box,cone,crown,add,mat,occupy,stats,buildings,existing:[...facilities,...civicSites],materials:{wood,rock,red,cream,roof,glass:litWindow,metal,leaf,green,white,water,foam,pave,grass}});
 scenic=planLaybys(net,culture.sites,(x,z,r)=>!parking.intersects(x,z,r)&&!reserved(x,z,r)&&!civicPlot(x,z,r)&&!birPlot(x,z,r)&&!obstacles.some(o=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r),at,waterInfo);renderLaybys(scenic,{add,at,mat});stats.scenicLaybys=scenic.map(s=>({label:s.label,x:s.stop[0],z:s.stop[1],site:s.site}));culture.destinations.push(...scenic.map(s=>({label:s.label,x:s.stop[0],z:s.stop[1],landmark:true,layby:true})));
 // District landmarks before vegetation, so props reserve their own space.
 addTownDetails({pc,app,net,box,cone,add,mat,at,h,clear,occupy,stats,waterInfo,buildings,materials:{road,white,yellow,concrete,pave,wood,roof,glass,metal,dark,leaf,red,blue,cream,grey,green,orange,foam,rock},freeOfObstacles:(x,z,r)=>!scenic.some(s=>s.has(x,z,r))&&!culture.reserved(x,z,r)&&!parking.intersects(x,z,r)&&!obstacles.some(o=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r)});
 landscapeLift({pc,app,net,design,box,cone,add,mat,at,h,clear,occupy,stats,waterInfo,materials:{wood,rock,grass,forest,leaf,pine,concrete,metal,road,pave,white,foam,water,dark,green,red,cream},buildings,rnd});
 // Scattered vegetation, varied height; avoid roads and building footprints.
 stats.detailedTrees=0;for(let i=0;i<1700;i++){const x=-700+rnd()*1090,z=-310+rnd()*995;if(!clear(x,z,2.7)||x>140&&x<360&&z>-185&&z<145)continue;const y=at(x,z),H=3+rnd()*8,r=H*.23;box(x,y+H*.23,z,.20,H*.46,.20,wood);if(stats.detailedTrees<240&&net.nearest(x,z)?.d<38){crown(x,y+H*.19,z,r,H*.70,pine,x*.13+z*.17);crown(x+.07,y+H*.44,z,r*.67,H*.56,leaf,x*.19-z*.13);stats.detailedTrees++}else{cone(x,y+H*.22,z,r,H*.68,pine);cone(x,y+H*.45,z,r*.73,H*.55,leaf)}stats.trees++;occupy(x,z,.30,.30)}
 for(let i=0;i<180;i++){const x=-690+rnd()*1060,z=-300+rnd()*980;if(!clear(x,z,1.2))continue;const r=.35+rnd()*1.25;cone(x,at(x,z)-.12,z,r,r*.7,rock,5)}
 // Small wave highlights on the lake and fjord.
 for(let i=0;i<140;i++){const x=-540+rnd()*1200,z=-260+rnd()*900;if(waterInfo(x,z)<-8)box(x,-.072,z,2+rnd()*8,.012,.10,foam)}
 // Finalize unique batches; spatial tiles allow normal frustum culling.
 // Physically render the reserved parking access on uncovered verges; avoid overlaying existing road or facility paving.
 for(const t of parking.tiles){if(facilityRoad(t.x,t.z)||design.pavementDistance(t.x,t.z)<.2||birPlot(t.x,t.z))continue;const x=t.i,z=t.j,pts=[x,at(x,z)+.16,z,x+1,at(x+1,z)+.16,z,x,at(x,z+1)+.16,z+1,x+1,at(x+1,z+1)+.16,z+1];add(road,pts,[0,2,1,1,2,3])}
 // Terrain/recorded-building line-of-sight check, separate from proximity and browser pixel tests.
 const scenicLife=createScenicLife({pc,root,sites:culture.sites,obstacles,at,waterInfo,mat,materials:{wood,cream,red,metal,glass,blue},stats});
 stats.cultureSight=sightAudit(net,[...culture.sites,...culture.vignettes,...buildings],at,buildings);
 streetLife({pc,app,net,box,add,mat,at,clear,occupy,stats,buildings,materials:{green,dark}});
 const unique=[...new Set(batches.values())];let tris=0;const detailTiles=[];for(const b of unique){if(!b.ix.length)continue;const g=new pc.Mesh(app.graphicsDevice);g.setPositions(b.p);const normals=pc.calculateNormals(b.p,b.ix);for(let i=0;i<normals.length;i+=3){const l=Math.hypot(normals[i],normals[i+1],normals[i+2]);if(!Number.isFinite(l)||l<1e-5){normals[i]=0;normals[i+1]=1;normals[i+2]=0}}g.setNormals(normals);g.setUvs(0,b.uv);g.setIndices(b.ix);g.update();const e=new pc.Entity(b.m.name+' tile');root.addChild(e);const groundLike=/Culture meadow transition|Scenic gravel|Culture gravel|Culture soil|Asphalt|Gravel|Meadow|Forest floor|Paving|Water|Road marking|White paint|Yellow paint|Ground contact|Facility paving|City paving|City asphalt|Camp meadow|Garden soil|Garden gravel|Fjord and lake|Cascade/i.test(b.m.name);e.addComponent('render',{meshInstances:[new pc.MeshInstance(g,b.m)],castShadows:!groundLike,receiveShadows:true});if(['Garden blossom','Ground contact','Garden soil','Garden gravel','Culture apples','Culture blossom','Culture hay','Culture gravel','Culture soil'].includes(b.m.name)){detailTiles.push({entity:e,...boundsXZ(b.p)})}tris+=b.ix.length/3}
 const obstacleBins=new Map();for(const o of obstacles){for(let i=Math.floor((o.x-o.hx-6)/20);i<=Math.floor((o.x+o.hx+6)/20);i++)for(let j=Math.floor((o.z-o.hz-6)/20);j<=Math.floor((o.z+o.hz+6)/20);j++){const key=i+','+j;if(!obstacleBins.has(key))obstacleBins.set(key,[]);obstacleBins.get(key).push(o)}}
 const birStaff=createBirStaff(pc,root,h,net,clear,{ids:characterIds,targets:[...destinations,...facilityTargets,...culture.destinations],drivers:new Set(characterRoster.filter(n=>n.driver).map(n=>n.id))}),wildlife=createWildlife(pc,root,h,net,clear,net.wet);const life=createTownLife(pc,root,net,h,clear,[...destinations,...facilityTargets,...culture.destinations]);const residents=createPeople(pc,root,net,h,birStaff.people,[...destinations,...facilityTargets,...culture.destinations],clear),elk=createElk(pc,root,net,h,clear,destinations.find(v=>v.label==='Gardane'));const parkingAudit=traffic.auditParking((x,z)=>{const out=new Set();for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of obstacleBins.get((Math.floor(x/20)+i)+','+(Math.floor(z/20)+j))??[])out.add(o);return [...out].filter(o=>Math.abs(o.x-x)<o.hx+9&&Math.abs(o.z-z)<o.hz+9)},(x,z)=>parking.has(x,z)||facilityRoad(x,z)||bir.isPublic(x,z)||design.pavementDistance(x,z)<=.4);traffic.parkingAudit=parkingAudit;stats.parkingRoutes=parkingAudit.routes;stats.parkingRoutesClear=parkingAudit.clear;stats.population=population;stats.humanNPCs=characterRoster.length;stats.backgroundPopulation=backgroundPopulation;stats.namedAnimalNPCs=1;stats.residents=residents.people.length;stats.residentVisitSites=residents.stops;stats.episodes=life.sites.length;stats.animals=wildlife.animals.length;stats.pastures=wildlife.sites.pasture.length;stats.wildlifeCrossings=wildlife.sites.crossings.length;stats.cyclists=traffic.cyclists.length;stats.birStaff=birStaff.people.filter(n=>!n.kind).length;stats.townNPC=birStaff.people.filter(n=>n.kind).length;stats.trafficNPC=traffic.cars.length;stats.rivalVehicles=traffic.rivals.length;stats.emergencyVehicles=traffic.units.length;let flow=0,lodTime=0,lastNight=-1;function evening(minute){const n=nightLevel(minute);if(Math.abs(n-lastNight)<.025)return;lastNight=n;litWindow.emissive.set(n*.72,n*.43,n*.16);litLamp.emissive.set(n*.85,n*.68,n*.35);litWindow.update();litLamp.update();stats.nightLight=n}function updateLOD(x,z,dt,quality=1){lodTime+=dt;if(lodTime<.3)return;lodTime=0;const radius=quality<1?180:quality>1?380:280;let active=0;for(const t of detailTiles){t.entity.enabled=distanceToBounds(x,z,t)<radius+(t.entity.enabled?35:0);if(t.entity.enabled)active++}stats.activeDetailTiles=active}function animate(dt,player){culture.animate(dt,player);life.step(dt,player);scenicLife.step(dt,player,life.state.minute);evening(life.state.minute);residents.step(dt,life.state.minute,player,traffic.cars);elk.step(dt,player,life.state.minute);wildlife.step(dt,player);traffic.step(dt,player,[...birStaff.people,...wildlife.roadUsers(),...life.roadUsers(),...(elk.visible&&!elk.riding?[elk]:[])],life.state.minute);birStaff.step(dt,player,traffic.cars);flow=(flow+dt*.65)%1;if(fallWater.diffuseMapOffset)fallWater.diffuseMapOffset.y=flow;if(water.diffuseMapOffset)water.diffuseMapOffset.x=flow*.14;if(water.normalMapOffset)water.normalMapOffset.y=flow*.2;}stats.roadReview=review.report;const scenicRoad=(x,z)=>scenic.some(s=>s.has(x,z));const accessRoad=(x,z)=>scenicRoad(x,z)||parking.has(x,z)||facilityRoad(x,z)||bir.isPublic(x,z)||civic.access.some(p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2);return {root,...net,scenicLife,evening,updateLOD,height:h,terrain:at,civicSites:civicSites,bir,city,roadAdvice:player=>scenicRoad(player.x,player.z)||bir.isPublic(player.x,player.z)||facilityRoad(player.x,player.z)?null:review.advice(player),laneGuidance:(player,manual)=>scenicRoad(player.x,player.z)||bir.isPublic(player.x,player.z)||facilityRoad(player.x,player.z)?null:lanes.guidance(player,manual,true),laneData:lanes,speedLimit:(x,z)=>scenicRoad(x,z)?15/3.6:bir.isPublic(x,z)?25/3.6:facilityRoad(x,z)?20/3.6:design.postedLimit(x,z),driveSpeedLimit:(x,z)=>scenicRoad(x,z)?15/3.6:bir.isPublic(x,z)?25/3.6:facilityRoad(x,z)?20/3.6:design.speedLimit(x,z),animate,obstacles,traffic,birStaff,wildlife,life,residents,elk,nearObstacles:(x,z)=>[...(obstacleBins.get(Math.floor(x/20)+','+Math.floor(z/20))??[]),...traffic.obstacles(x,z),...scenicLife.obstacles(x,z),...birStaff.obstacles(x,z),...wildlife.obstacles(x,z),...life.obstacles(x,z),...(elk.visible&&!elk.riding&&Math.hypot(x-elk.x,z-elk.z)<15?[{x:elk.x,z:elk.z,hx:.7,hz:1}]:[])],spawn,bounds,destinations:[...destinations,...facilityTargets,...culture.destinations],stats:Object.assign(stats,{batches:unique.length,triangles:tris,detailTiles:detailTiles.length}),isRoad:(x,z)=>accessRoad(x,z)||design.pavementDistance(x,z)<=.2,surface:(x,z)=>scenicRoad(x,z)?'gravel':accessRoad(x,z)||design.pavementDistance(x,z)<=.2?'asphalt':design.pavementDistance(x,z)<1.35?'gravel':'grass',points:net.paths.flatMap(p=>p.points)};
}
