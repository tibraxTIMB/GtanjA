import {facilities,world,onLot,onAccess,facilityRoad} from './city-sites-27.mjs';
export function buildCityFacilities({pc,app,net,design,box,cone,add,mat,at,h,occupy,clear,stats,buildings,waterInfo,parking,materials:M}){
 const {road,pave,concrete,white,yellow,wood,roof,glass,metal,dark,red,blue,cream,grey,green,orange,leaf,brick,rock}=M;
 const apron=mat('Facility paving',[.36,.38,.39]),sidewalk=mat('City paving',[.62,.62,.59]),asphalt=mat('City asphalt access',[.20,.22,.24]),lawn=mat('Camp meadow',[.36,.47,.25]),signMaterial=mat('City signs 27',[1,1,1]),palette=[cream,brick,grey,green,red];
 // Reuse the existing atlas and batching: a readable visual identity at frequently used stops.
 const landmarkSigns={home:['#264256','#a7e0ff'],garden:['#214836','#a6e9b2'],repair:['#292d42','#ffd068'],saw:['#543622','#ffd0a8'],contract:['#483549','#e4bbff'],bus:['#213f61','#9edcff'],cafe:['#582c3a','#ffc7a3']};
 const titles=[...facilities.map(s=>s.id==='fuel'?'BENZEN':s.id==='home'?'SAFEHOUSE':s.label.toUpperCase()),'MATBUTIKK','BAKERI','APOTEK','HOTELL','KAFÉ','KONTOR','STROPSHOP','PIMPMYTRAILER'];
 const c=document.createElement('canvas');c.width=2048;c.height=1024;const ctx=c.getContext('2d');
 titles.forEach((t,i)=>{const x=i%4*512,y=Math.floor(i/4)*128,s=facilities[i],landmark=landmarkSigns[s?.id];
 ctx.fillStyle=landmark?.[0]??(s?(s.id==='police'?'#224d79':s.id==='fire'?'#ae3126':s.id==='fuel'?'#b04e23':'#244d43'):'#283c50');ctx.fillRect(x+4,y+4,504,120);
 ctx.strokeStyle=landmark?.[1]??'#e9e8df';ctx.lineWidth=landmark?5:3;ctx.strokeRect(x+8,y+8,496,112);
 if(landmark){ctx.fillStyle=landmark[1];ctx.fillRect(x+19,y+22,7,84);ctx.fillRect(x+486,y+22,7,84)}
 const usable=landmark?446:470;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';let size=66;
 do{ctx.font='900 '+size+'px sans-serif';if(ctx.measureText(t).width<usable)break;size-=2}while(size>29);ctx.fillText(t,x+256,y+64,usable)});
 const tex=new pc.Texture(app.graphicsDevice,{width:2048,height:1024,format:pc.PIXELFORMAT_RGBA8,mipmaps:true,anisotropy:8});tex.setSource(c);signMaterial.diffuseMap=tex;signMaterial.useLighting=false;signMaterial.update();
 function sign(x,y,z,w,ht,i,fx,fz){const dx=fz*w/2,dz=-fx*w/2,u=(i%4)/4,v=Math.floor(i/4)/8;add(signMaterial,[x-dx,y-ht/2,z-dz,x+dx,y-ht/2,z+dz,x+dx,y+ht/2,z+dz,x-dx,y+ht/2,z-dz],[0,1,2,0,2,3],[u+.003,v+.120,u+.247,v+.120,u+.247,v+.005,u+.003,v+.005])}
 function pad(x,z,w,d,m,offset=.12){const nx=Math.max(1,Math.ceil(w/2)),nz=Math.max(1,Math.ceil(d/2)),p=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const X=x-w/2+w*i/nx,Z=z-d/2+d*j/nz;p.push(X,at(X,Z)+offset,Z)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}add(m,p,ix)}
 function localPad(s,u,v,w,d,m,offset=.12){const [x,z]=world(s,u,v);pad(x,z,Math.abs(s.fz)*w+Math.abs(s.fx)*d,Math.abs(s.fx)*w+Math.abs(s.fz)*d,m,offset)}
 function piece(s,u,v,y,w,H,d,m,collision=false){const [x,z]=world(s,u,v),yaw=Math.atan2(s.fx,s.fz),Y=at(x,z);box(x,Y+y,z,w,H,d,m,yaw);if(collision)occupy(x,z,Math.abs(s.fz)*w+Math.abs(s.fx)*d,Math.abs(s.fx)*w+Math.abs(s.fz)*d)}
 function panel(s,u,v,y,w,ht,i){const [x,z]=world(s,u,v);sign(x,at(x,z)+y,z,w,ht,i,s.fx,s.fz)}
 function structure(s,u,v,w,d,H,m,index,doors=0){piece(s,u,v,H/2,w,H,d,m,true);piece(s,u,v,H+.16,w+.4,.32,d+.4,roof);const front=v+d/2;piece(s,u,front+.06,H*.83,w-.8,.8,.13,dark);panel(s,u,front+.14,H*.83,w-.9,.78,index);
 for(let i=0;i<Math.max(2,doors);i++){const U=u-w/2+(i+.5)*w/Math.max(2,doors),W=w/Math.max(2,doors)-.7;piece(s,U,front+.045,doors?1.65:1.45,W,doors?3.3:1.95,.09,doors?dark:glass);if(doors)for(let j=1;j<5;j++)piece(s,U,front+.10,j*.57,W,.035,.03,metal)}}
 function parkedTrailer(s,u,v,col){piece(s,u,v,.56,1.65,.16,2.6,wood);for(const x of [-.88,.88]){piece(s,u+x,v,.38,.24,.65,.65,dark);piece(s,u+x,v,.84,.08,.44,2.6,col)}for(const z of [-1.3,1.3])piece(s,u,v+z,.84,1.75,.44,.08,col);piece(s,u,v+1.8,.40,.12,.12,1.2,metal);const [x,z]=world(s,u,v);occupy(x,z,2.1,3.8)}
 function lamp(s,u,v){const p=world(s,u,v);if(parking?.intersects(...p,.65)){v-=7;const q=world(s,u,v);if(parking.intersects(...q,.65))return}piece(s,u,v,2.9,.15,5.8,.15,metal,true);piece(s,u,v,5.8,.9,.14,.35,cream)}
 function line(s,u,v,w,d,m=white){localPad(s,u,v,w,d,m,.17)}
 for(const [i,s] of facilities.entries()){
 const back=-s.d/2,front=s.d/2;
 localPad(s,0,0,s.w,s.d,['camp','garden'].includes(s.kind)?lawn:apron);
 // Driveway meets existing asphalt without an overlapping surface.
 const end=s.L-((net.nearest(s.ax,s.az)?.s.w??8)/2+.9),start=front-.15;if(end>start)localPad(s,0,(start+end)/2,11.6,end-start,asphalt,.13);
 line(s,-5.5,front-3,.12,6);line(s,5.5,front-3,.12,6);
 for(const side of [-1,1]){lamp(s,side*(s.w/2-2),front-3);for(let j=0;j<3;j++){const u=side*(s.w/2-4-j*3.1);if(Math.abs(u)<7)continue;line(s,u,front-6,.11,5.3)}}
 // Entrance sign is outside the 11.6m clear throat.
 {const u=-s.w/2+3,v=front-2,q=world(s,u,v),V=parking?.intersects(...q,.6)?front-9:v;const p=world(s,u,V);if(!parking?.intersects(...p,.6)){piece(s,u,V,1.5,.13,3,.13,metal,true);
 if(landmarkSigns[s.id]){
  // Mount readable faces on both sides of the existing post. No new collider or lane marking.
  panel(s,u,V+.08,3,8,1.38,i);
  const [x,z]=world(s,u,V-.08);sign(x,at(x,z)+3,z,8,1.38,i,-s.fx,-s.fz);
 }else panel(s,u,V,3,6.2,1.1,i)}}
 if(s.kind==='fuel'){structure(s,0,back+7,s.w-6,12,4.7,cream,i);for(const side of [-1,1]){piece(s,side*8,-1,2.35,.36,4.7,.36,metal,true);piece(s,side*8,-1,.85,1.1,1.7,.7,red,true);piece(s,side*8,.38,.88,.6,.65,.08,dark)}piece(s,0,-1,4.85,24,.50,13,red);piece(s,0,-1,5.16,24.4,.12,13.4,cream);panel(s,0,5.6,4.85,16,1,i)}
 else if(s.kind==='wash'){for(const side of [-1,1]){const u=side*7;piece(s,u-3.4,-5,1.7,.25,3.4,14,concrete,true);piece(s,u+3.4,-5,1.7,.25,3.4,14,concrete,true);piece(s,u,-5,3.7,7,.3,14,blue);piece(s,u,-10,1.6,6.7,3.2,.22,grey,true);piece(s,u+2.7,-4,1.2,.45,2.4,.65,metal);line(s,u,-4,5.5,11,asphalt)}panel(s,0,2.1,3.85,18,1.1,i)}
 else if(s.kind==='trailer'){structure(s,-14,back+7,25,12,5.0,grey,titles.indexOf('STROPSHOP'),2);structure(s,14,back+7,25,12,5.0,blue,titles.indexOf('PIMPMYTRAILER'),2);for(const u of [-23,0,23]){const q=world(s,u,-2);if(!parking?.intersects(...q,2.4))parkedTrailer(s,u,-2,metal)}}
 else if(s.kind==='heim'){structure(s,-10,back+9,15,15,5.5,cream,i);structure(s,11,back+8,12,13,3.6,grey,i,1);line(s,0,2,.15,8,yellow);line(s,-2,2,.15,8);line(s,2,2,.15,8);localPad(s,-12,5,14,10,lawn);for(const u of [-17,-13,-9])piece(s,u,7,.25,2.8,.5,1.4,wood,true)}
 else if(['repair','fire','police','lager','contract','saw'].includes(s.kind)){structure(s,0,back+8,s.w-7,14,s.kind==='fire'?6.1:5.8,s.kind==='fire'?red:s.kind==='police'?blue:grey,i,s.kind==='police'?2:3);if(['lager','contract','saw'].includes(s.kind)){for(const u of [-s.w/2+5,s.w/2-5])for(const v of [-1,5]){piece(s,u,v,.5,4,1,4,wood,true);for(let j=0;j<3;j++)piece(s,u,v,1.15+j*.26,3.7,.23,3.4,s.kind==='contract'?rock:wood)}}}
 else if(s.kind==='garden'){structure(s,-9,back+9,20,14,4.5,green,i);for(const u of [7,16])for(const v of [-7,0,6]){piece(s,u,v,.4,5,.8,3,wood,true);for(let a=-1;a<=1;a++){const [x,z]=world(s,u+a*1.3,v);cone(x,at(x,z)+.75,z,.65,1.7,leaf)}}}
 else if(s.kind==='bus'){piece(s,0,back+4,2.5,s.w-8,.28,5,metal);for(const u of [-21,-7,7,21]){piece(s,u,back+4,1.25,.22,2.5,.22,metal,true);piece(s,u,back+4.9,1.25,5,1.9,.10,glass);piece(s,u,back+3.4,.5,3,.13,.48,wood);line(s,u,back+12,.16,10,yellow)}panel(s,0,back+6.5,3.1,18,1.0,i)}
 else if(s.kind==='camp'){localPad(s,0,0,12,s.d,asphalt,.16);for(const side of [-1,1])for(const v of [-16,-5,6]){const u=side*19;localPad(s,u,v,10,8,pave,.15);piece(s,u,v,1.45,3.2,2.6,6.5,cream,true);piece(s,u,v,2.82,3.25,.15,6.6,roof);piece(s,u,v+3.3,1.7,2.5,.7,.08,glass)}structure(s,23,back+5,14,9,3.4,green,i)}
 else if(s.kind==='golf'){structure(s,0,back+7,28,12,4.6,cream,i);piece(s,0,back+1,5.05,30,.42,13.2,roof);for(const u of [-17,17]){piece(s,u,back+6,1.3,6,2.6,8,green,i);for(const v of [-1,5]){piece(s,u,v,.55,1.5,.15,2.3,white,true);piece(s,u,v,1.3,1.5,.12,1.3,metal);for(const side of [-1,1])for(const dz of [-.8,.8])piece(s,u+side*.65,v+dz,.27,.24,.5,.4,dark)}}line(s,-3,10,.12,14,yellow);line(s,3,10,.12,14,yellow);line(s,0,3,6,.12,yellow);line(s,0,17,6,.12,yellow)}
 else if(s.kind==='slip'){structure(s,-9,back+6,12,10,3.8,grey,i);localPad(s,6,0,11,s.d,concrete,.16);const [x,z]=world(s,6,back);let endX=x;for(let k=0;k<60;k++){endX=x+k*.8;if(waterInfo(endX,z)<-3)break}if(endX>x+2){const startY=at(x,z)+.16,L=endX-x,pts=[x,startY,z-4,x,startY,z+4,endX,-1.1,z-4,endX,-1.1,z+4];add(concrete,pts,[0,1,2,1,3,2])}}
 else{const H=s.kind==='hall'?12.2:s.kind==='cafe'?6.9:8.7;structure(s,0,back+10,s.w-5,18,H,s.kind==='hall'?brick:cream,i);for(let f=1;f<Math.floor(H/3);f++)for(let u=-s.w/2+5;u<s.w/2-4;u+=3.4)piece(s,u,back+19.06,1.65+f*2.7,1.4,1.35,.09,glass);if(s.kind==='cafe')for(const u of [-9,9])for(const v of [0,5]){piece(s,u,v,.77,1.4,.12,1.4,wood,true);piece(s,u,v,.39,.12,.78,.12,metal);piece(s,u,v,2.4,2.1,.12,2.1,red)}}
 }
 // Perimeter blocks: street-facing mixed-use facades, not random detached boxes.
 const candidates=[];for(const z of [-18,18])for(const x of [176,199,223,247,271,295,311])candidates.push({x,z,w:18,d:16,fx:0,fz:-Math.sign(z)});
 for(const x of [169,311])for(const z of [-155,-128,-101,-74,-47,47,74,101,119])candidates.push({x,z,w:18,d:22,fx:x===169?-1:1,fz:0});
 for(const z of [-165,120])for(const x of [193,218,243,268,293])candidates.push({x,z,w:21,d:16,fx:0,fz:z<0?-1:1});
 const square=[[240,75],[240,-90],[240,-120],[215,95],[280,-100]].find(([x,z])=>clear(x,z,12));
 // Compact interior blocks frame pedestrian lanes and courtyards within the large road grid.
 for(const z of [-145,-118,-91,-64,65,92,116])for(const x of [192,219,246,273,296])candidates.push({x,z,w:18,d:17,fx:0,fz:z<0?-1:1,inner:true});
 let blockCount=0;
 for(const q of candidates){const {x,z,fx,fz}=q,w=q.w,d=q.d,ww=Math.abs(fz)*w+Math.abs(fx)*d,dd=Math.abs(fx)*w+Math.abs(fz)*d;let ok=true;for(let a=-ww/2;a<=ww/2+.01;a+=Math.max(1,ww/4))for(let b=-dd/2;b<=dd/2+.01;b+=Math.max(1,dd/4))if(!clear(x+a,z+b,1.0))ok=false;if(!ok||square&&Math.abs(x-square[0])<ww/2+12&&Math.abs(z-square[1])<dd/2+12)continue;const s={x,z,fx,fz},floors=3+(blockCount%3),H=3.6+(floors-1)*2.9,m=palette[blockCount%palette.length],front=d/2;
 const y=at(x,z);piece(s,0,0,H/2,w,H,d,m,true);piece(s,0,0,H+.17,w+.45,.34,d+.45,roof);
 piece(s,0,front+.09,1.7,w-.5,3.1,.18,dark);
 for(let u=-w/2+2;u<w/2-1;u+=3.1){piece(s,u,front+.20,1.65,2.75,2.3,.09,glass);for(let f=1;f<floors;f++){piece(s,u,front+.07,1.7+f*2.9,1.65,1.72,.15,cream);piece(s,u,front+.16,1.7+f*2.9,1.33,1.42,.08,glass);if(blockCount%3===0&&f%2===1)piece(s,u,front+.4,.85+f*2.9,1.85,.1,.72,metal)}}
 for(let f=1;f<floors;f++){piece(s,0,front+.16,.65+f*2.9,w+.15,.13,.32,cream);for(const side of [-1,1])for(let v=-d/2+2;v<d/2-1;v+=3.2)piece(s,side*(w/2+.08),v,1.7+f*2.9,.11,1.4,1.3,glass)}
 piece(s,0,front+.6,3.3,w+.15,.15,1.2,blockCount%2?red:grey);panel(s,0,front+.12,3.85,w*.72,.74,facilities.length+blockCount%6);if(q.inner){const [px,pz]=world(s,0,front+1.65);if(clear(px,pz,1.1))pad(px,pz,w,2.8,sidewalk,.14)}buildings.push({x,z,w:ww,d:dd,y,H,kind:'urban'});blockCount++}
 // Continuous pavements following the urban road geometry, stopping before junctions.
 let pavementM=0;
 for(const path of net.paths){if(!path.points.every(([x,z])=>x>=70&&x<=330&&z>=-181&&z<=136))continue;
 for(let i=1;i<path.points.length;i++){const a=path.points[i-1],b=path.points[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=dz/L,nz=-dx/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(design.nearJunction(mx,mz))continue;
 for(const side of [-1,1]){const pts=[];let good=true;for(const q of [a,b])for(const k of [path.w/2+.25,path.w/2+3.0]){const x=q[0]+nx*k*side,z=q[1]+nz*k*side;if(facilityRoad(x,z)||waterInfo(x,z)<1||design.pavementDistance(x,z)<.12)good=false;pts.push(x,at(x,z)+.20,z)}if(good){add(sidewalk,pts,side===1?[0,2,1,1,2,3]:[0,1,2,1,3,2]);pavementM+=L}}}}
 // Public square with street furniture, tree planters and paving.
 const [tx,tz]=square??[240,75];if(square&&clear(tx,tz,11)){pad(tx,tz,21,22,sidewalk,.16);for(const u of [-8,8])for(const v of [-8,8]){box(tx+u,at(tx+u,tz+v)+.35,tz+v,2.3,.7,2.3,concrete);occupy(tx+u,tz+v,2.3,2.3);cone(tx+u,at(tx+u,tz+v)+.7,tz+v,1.8,4.8,leaf)}for(const u of [-5,5])box(tx+u,at(tx+u,tz)+.46,tz,3,.18,.6,wood);stats.citySquare=1}
 stats.facilities=facilities.length;stats.cityBlocks=blockCount;stats.cityPavementM=Math.round(pavementM);return {facilities,road:facilityRoad}
}
